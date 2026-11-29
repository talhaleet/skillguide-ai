from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.onboarding import (
    AssessmentQuestionPublic,
    AssessmentResultResponse,
    AssessmentSubmitRequest,
    ContactCreateRequest,
    ContactCreateResponse,
    SkillProfileResponse,
    TutorialProgressUpdate,
    TutorialWithProgressResponse,
    UserEventCreate,
    UserEventResponse,
)
from app.services.onboarding_service import OnboardingService
from app.services.skill_engine import SkillEstimationEngine

router = APIRouter(tags=["Onboarding & SkillGuide"])


@router.get("/assessments/questions", response_model=list[AssessmentQuestionPublic])
def get_assessment_questions(
    _current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[AssessmentQuestionPublic]:
    return OnboardingService(db).get_assessment_questions()


@router.post("/assessments/submit", response_model=AssessmentResultResponse, status_code=status.HTTP_201_CREATED)
def submit_assessment(
    payload: AssessmentSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AssessmentResultResponse:
    return OnboardingService(db).submit_assessment(current_user, payload)


@router.get("/assessments/latest", response_model=AssessmentResultResponse | None)
def get_latest_assessment(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> AssessmentResultResponse | None:
    return OnboardingService(db).get_latest_assessment(current_user)


@router.get("/skills/me", response_model=SkillProfileResponse)
def get_my_skill_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SkillProfileResponse:
    return OnboardingService(db).get_skill_profile(current_user)


@router.post("/skills/recalculate", response_model=SkillProfileResponse)
def recalculate_my_skill_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SkillProfileResponse:
    SkillEstimationEngine(db).recalculate_for_user(current_user)
    return OnboardingService(db).get_skill_profile(current_user)


@router.post("/events", response_model=UserEventResponse, status_code=status.HTTP_201_CREATED)
def track_event(
    payload: UserEventCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> UserEventResponse:
    return OnboardingService(db).track_event(current_user, payload)


@router.get("/tutorials/contextual", response_model=list[TutorialWithProgressResponse])
def get_contextual_tutorials(
    feature_key: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[TutorialWithProgressResponse]:
    return OnboardingService(db).get_contextual_tutorials(current_user, feature_key)


@router.post("/tutorials/{tutorial_id}/progress", response_model=TutorialWithProgressResponse)
def update_tutorial_progress(
    tutorial_id: str,
    payload: TutorialProgressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TutorialWithProgressResponse:
    return OnboardingService(db).update_tutorial_progress(current_user, tutorial_id, payload)


@router.post("/contact", response_model=ContactCreateResponse, status_code=status.HTTP_201_CREATED)
def submit_contact(
    payload: ContactCreateRequest,
    db: Session = Depends(get_db),
) -> ContactCreateResponse:
    return OnboardingService(db).submit_contact_message(payload)
