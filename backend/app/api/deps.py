from fastapi import Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import AppException
from app.core.security import decode_token
from app.models.user import User
from app.repositories.user_repository import UserRepository

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if not credentials or credentials.scheme.lower() != "bearer":
        raise AppException(
            message="Authentication required.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="NOT_AUTHENTICATED",
        )

    payload = decode_token(credentials.credentials)
    if not payload or payload.get("type") != "access" or not payload.get("sub"):
        raise AppException(
            message="Invalid or expired access token.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="INVALID_TOKEN",
        )

    repo = UserRepository(db)
    user = repo.get_by_id(str(payload["sub"]))
    if not user or not user.is_active:
        raise AppException(
            message="User account not found or inactive.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="USER_NOT_FOUND",
        )
    return user


def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise AppException(
            message="Administrator access required.",
            status_code=status.HTTP_403_FORBIDDEN,
            code="FORBIDDEN",
        )
    return current_user
