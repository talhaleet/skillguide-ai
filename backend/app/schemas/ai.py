from pydantic import BaseModel, Field


class AIExplainRequest(BaseModel):
    feature_key: str = Field(default="dashboard", max_length=64)
    page_path: str = Field(default="/dashboard", max_length=160)
    user_question: str = Field(default="", max_length=400)


class AIExplanationPayload(BaseModel):
    headline: str = Field(min_length=3, max_length=160)
    summary: str = Field(min_length=10, max_length=600)
    steps: list[str] = Field(min_length=1, max_length=5)
    pro_tip: str = Field(min_length=5, max_length=300)
    shortcut: str | None = Field(default=None, max_length=120)


class AIExplainResponse(BaseModel):
    id: str
    feature_key: str
    skill_level: str
    provider: str
    fallback_used: bool
    latency_ms: int
    explanation: AIExplanationPayload
