from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class AssessmentQuestionPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    category: str
    prompt: str
    options_json: list[str]
    order_index: int


class AssessmentAnswerInput(BaseModel):
    question_id: str
    selected_option_index: int = Field(ge=0, le=10)
    time_spent_ms: int = Field(default=0, ge=0)


class AssessmentSubmitRequest(BaseModel):
    answers: list[AssessmentAnswerInput] = Field(min_length=1)


class AssessmentAnswerReview(BaseModel):
    question_id: str
    category: str
    prompt: str
    options: list[str]
    selected_option_index: int
    correct_option_index: int
    is_correct: bool
    explanation: str


class AssessmentResultResponse(BaseModel):
    id: str
    raw_score: float
    max_score: float
    percentage: float
    assigned_level: str
    explanation: str
    completed_at: datetime
    reviews: list[AssessmentAnswerReview]


class SkillHistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    previous_level: str | None
    new_level: str
    previous_score: float | None
    new_score: float
    reason: str
    signals_snapshot: dict
    created_at: datetime


class SkillProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    current_level: str
    composite_score: float
    assessment_score: float
    completion_score: float
    error_score: float
    help_score: float
    time_score: float
    sample_count: int
    last_evaluated_at: datetime
    history: list[SkillHistoryItem] = []


class UserEventCreate(BaseModel):
    event_type: str = Field(
        pattern="^(page_visit|feature_use|task_start|task_complete|action_failed|repeated_attempt|help_request|tutorial_skip|tutorial_complete|guidance_dismiss)$"
    )
    page_path: str = Field(default="", max_length=160)
    feature_key: str = Field(default="", max_length=64)
    duration_ms: int | None = Field(default=None, ge=0)
    metadata_json: dict = Field(default_factory=dict)


class UserEventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    event_type: str
    page_path: str
    feature_key: str
    duration_ms: int | None
    created_at: datetime


class TutorialStepResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    step_number: int
    title: str
    explanation: str
    expected_action: str
    hint_text: str


class TutorialWithProgressResponse(BaseModel):
    id: str
    slug: str
    title: str
    description: str
    target_level: str
    feature_key: str
    format: str
    estimated_minutes: int
    status: str
    current_step: int
    steps: list[TutorialStepResponse]


class TutorialProgressUpdate(BaseModel):
    status: str = Field(pattern="^(not_started|in_progress|completed|skipped|dismissed)$")
    current_step: int = Field(default=1, ge=1)


class ContactCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(min_length=3, max_length=180)
    category: str = Field(default="general", pattern="^(general|hci_study|support|feedback|partnership)$")
    message: str = Field(min_length=10, max_length=3000)


class ContactCreateResponse(BaseModel):
    id: str
    message: str
    created_at: datetime
