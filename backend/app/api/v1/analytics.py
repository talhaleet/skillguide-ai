from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin, get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.analytics import (
    AdminAnalyticsResponse,
    FeedbackCreateRequest,
    FeedbackResponse,
    UserAnalyticsResponse,
)
from app.services.analytics_service import AnalyticsService

router = APIRouter(tags=["Analytics & Feedback"])


@router.get("/analytics/me", response_model=UserAnalyticsResponse)
def get_my_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserAnalyticsResponse:
    return AnalyticsService(db).get_user_analytics(current_user)


@router.get("/analytics/admin", response_model=AdminAnalyticsResponse)
def get_admin_analytics(
    _admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> AdminAnalyticsResponse:
    return AnalyticsService(db).get_admin_analytics()


@router.post("/feedback", response_model=FeedbackResponse, status_code=status.HTTP_201_CREATED)
def submit_feedback(
    payload: FeedbackCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FeedbackResponse:
    return AnalyticsService(db).submit_feedback(current_user, payload)


@router.get("/feedback/me", response_model=list[FeedbackResponse])
def list_my_feedback(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[FeedbackResponse]:
    return AnalyticsService(db).list_my_feedback(current_user)
