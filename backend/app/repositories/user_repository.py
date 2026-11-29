from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.user import PasswordResetToken, User, UserProfile


class UserRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_email(self, email: str) -> User | None:
        stmt = select(User).options(selectinload(User.profile)).where(User.email == email.lower())
        return self.db.execute(stmt).scalar_one_or_none()

    def get_by_id(self, user_id: str) -> User | None:
        stmt = select(User).options(selectinload(User.profile)).where(User.id == user_id)
        return self.db.execute(stmt).scalar_one_or_none()

    def create_user_with_profile(
        self,
        *,
        email: str,
        password_hash: str,
        full_name: str,
        job_role: str = "",
        tracking_consent: bool = True,
        role: str = "user",
    ) -> User:
        user = User(
            email=email.lower(),
            password_hash=password_hash,
            role=role,
            is_active=True,
        )
        profile = UserProfile(
            full_name=full_name.strip(),
            job_role=job_role.strip(),
            tracking_consent=tracking_consent,
        )
        user.profile = profile
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return self.get_by_id(user.id)  # type: ignore[return-value]

    def update_profile(self, user: User, updates: dict) -> User:
        for key, value in updates.items():
            if value is not None and hasattr(user.profile, key):
                setattr(user.profile, key, value)
        self.db.commit()
        return self.get_by_id(user.id)  # type: ignore[return-value]

    def update_password(self, user: User, new_password_hash: str) -> None:
        user.password_hash = new_password_hash
        self.db.commit()

    def create_reset_token(self, user_id: str, token_hash: str, expires_at: datetime) -> PasswordResetToken:
        record = PasswordResetToken(
            user_id=user_id,
            token_hash=token_hash,
            expires_at=expires_at,
        )
        self.db.add(record)
        self.db.commit()
        return record

    def get_valid_reset_token(self, token_hash: str) -> PasswordResetToken | None:
        now = datetime.now(timezone.utc)
        stmt = select(PasswordResetToken).where(
            PasswordResetToken.token_hash == token_hash,
            PasswordResetToken.used_at.is_(None),
            PasswordResetToken.expires_at > now,
        )
        return self.db.execute(stmt).scalar_one_or_none()

    def mark_reset_token_used(self, record: PasswordResetToken) -> None:
        record.used_at = datetime.now(timezone.utc)
        self.db.commit()
