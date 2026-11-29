from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class SkillProgressionPoint(BaseModel):
    timestamp: datetime
    score: float
    level: str
    reason: str


class FeatureUsageItem(BaseModel):
    feature_key: str
    count: int


class AchievementItem(BaseModel):
    key: str
    title: str
    description: str
    earned: bool


class RecentActivityItem(BaseModel):
    event_type: str
    feature_key: str
    page_path: str
    created_at: datetime


class UserAnalyticsResponse(BaseModel):
    current_level: str
    composite_score: float
    assessment_score: float
    completion_score: float
    error_score: float
    help_score: float
    time_score: float
    sample_count: int
    tutorials_completed: int
    tutorials_total: int
    tutorials_remaining: int
    help_requests_count: int
    total_events_count: int
    skill_progression: list[SkillProgressionPoint]
    most_used_features: list[FeatureUsageItem]
    achievements: list[AchievementItem]
    recent_activity: list[RecentActivityItem]


class TierDistributionItem(BaseModel):
    level: str
    count: int


class AdminAnalyticsResponse(BaseModel):
    total_users: int
    skill_distribution: list[TierDistributionItem]
    tutorial_completion_rate: float
    avg_time_to_first_success_sec: float | None
    total_help_requests: int
    avg_help_requests_per_user: float
    common_errors: list[FeatureUsageItem]
    total_events: int
    feedback_count: int
    avg_rating: float | None
    avg_sus_score: float | None


class FeedbackCreateRequest(BaseModel):
    context_page: str = Field(default="/analytics", max_length=120)
    rating: int = Field(ge=1, le=5)
    category: str = Field(default="usability", pattern="^(usability|guidance|bug|suggestion|sus)$")
    comment: str = Field(default="", max_length=2000)
    sus_scores: list[int] | None = None

    @field_validator("sus_scores")
    @classmethod
    def validate_sus(cls, v: list[int] | None) -> list[int] | None:
        if v is None:
            return None
        if len(v) != 10:
            raise ValueError("SUS survey requires exactly 10 Likert responses (1-5).")
        if any(score < 1 or score > 5 for score in v):
            raise ValueError("Each SUS response must be between 1 and 5.")
        return v


class FeedbackResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    context_page: str
    rating: int
    category: str
    comment: str
    sus_score: float | None
    created_at: datetime
