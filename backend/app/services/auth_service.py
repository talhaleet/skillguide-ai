import logging
from datetime import datetime, timedelta, timezone

from fastapi import status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import AppException
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_reset_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserProfileUpdateRequest,
    UserResponse,
)

logger = logging.getLogger(__name__)


class AuthService:
    def __init__(self, db: Session):
        self.repo = UserRepository(db)

    def register(self, payload: RegisterRequest) -> TokenResponse:
        existing = self.repo.get_by_email(payload.email)
        if existing:
            raise AppException(
                message="An account with this email already exists.",
                status_code=status.HTTP_409_CONFLICT,
                code="EMAIL_ALREADY_EXISTS",
            )

        user = self.repo.create_user_with_profile(
            email=payload.email,
            password_hash=hash_password(payload.password),
            full_name=payload.full_name,
            job_role=payload.job_role,
            tracking_consent=payload.tracking_consent,
        )
        return self._build_token_response(user)

    def login(self, payload: LoginRequest) -> TokenResponse:
        user = self.repo.get_by_email(payload.email)
        if not user or not verify_password(payload.password, user.password_hash):
            raise AppException(
                message="Invalid email or password.",
                status_code=status.HTTP_401_UNAUTHORIZED,
                code="INVALID_CREDENTIALS",
            )
        if not user.is_active:
            raise AppException(
                message="This account is inactive.",
                status_code=status.HTTP_403_FORBIDDEN,
                code="ACCOUNT_INACTIVE",
            )
        return self._build_token_response(user)

    def refresh(self, payload: RefreshRequest) -> TokenResponse:
        decoded = decode_token(payload.refresh_token)
        if not decoded or decoded.get("type") != "refresh" or not decoded.get("sub"):
            raise AppException(
                message="Invalid or expired refresh token.",
                status_code=status.HTTP_401_UNAUTHORIZED,
                code="INVALID_REFRESH_TOKEN",
            )
        user = self.repo.get_by_id(str(decoded["sub"]))
        if not user or not user.is_active:
            raise AppException(
                message="User account not found or inactive.",
                status_code=status.HTTP_401_UNAUTHORIZED,
                code="USER_NOT_FOUND",
            )
        return self._build_token_response(user)

    def forgot_password(self, payload: ForgotPasswordRequest) -> MessageResponse:
        user = self.repo.get_by_email(payload.email)
        dev_token: str | None = None

        if user and user.is_active:
            raw_token, token_hash = generate_reset_token()
            expires_at = datetime.now(timezone.utc) + timedelta(
                minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES
            )
            self.repo.create_reset_token(user.id, token_hash, expires_at)
            logger.info("Password reset token generated for user_id=%s", user.id)
            if settings.DEBUG and settings.ENVIRONMENT.lower() in ("development", "dev", "test"):
                dev_token = raw_token

        return MessageResponse(
            message="If an account with that email exists, password reset instructions have been prepared.",
            dev_reset_token=dev_token,
        )

    def reset_password(self, payload: ResetPasswordRequest) -> MessageResponse:
        token_hash = hash_token(payload.token)
        record = self.repo.get_valid_reset_token(token_hash)
        if not record:
            raise AppException(
                message="Reset token is invalid or has expired.",
                status_code=status.HTTP_400_BAD_REQUEST,
                code="INVALID_RESET_TOKEN",
            )

        user = self.repo.get_by_id(record.user_id)
        if not user:
            raise AppException(
                message="Account not found.",
                status_code=status.HTTP_404_NOT_FOUND,
                code="USER_NOT_FOUND",
            )

        self.repo.update_password(user, hash_password(payload.new_password))
        self.repo.mark_reset_token_used(record)
        return MessageResponse(message="Password has been reset successfully. You can now sign in.")

    def update_profile(self, user: User, payload: UserProfileUpdateRequest) -> UserResponse:
        updated = self.repo.update_profile(user, payload.model_dump(exclude_unset=True))
        return UserResponse.model_validate(updated)

    @staticmethod
    def _build_token_response(user: User) -> TokenResponse:
        access_token = create_access_token(subject=user.id, extra_claims={"role": user.role})
        refresh_token = create_refresh_token(subject=user.id)
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=UserResponse.model_validate(user),
        )
