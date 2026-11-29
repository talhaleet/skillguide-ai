import logging
import time

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.ai.providers import DeterministicFallbackProvider, get_configured_provider
from app.models.intelligence import AIExplanation
from app.models.onboarding import TutorialProgress, UserEvent
from app.models.user import User
from app.schemas.ai import AIExplainRequest, AIExplainResponse
from app.services.onboarding_service import OnboardingService

logger = logging.getLogger(__name__)


class AIExplanationService:
    """
    Generates contextual, skill-adapted explanations using strictly structured context.
    Always validates LLM output against Pydantic schemas and falls back deterministically.
    """

    def __init__(self, db: Session):
        self.db = db

    def explain(self, user: User, payload: AIExplainRequest) -> AIExplainResponse:
        skill = OnboardingService(self.db).get_skill_profile(user)

        recent_errors = (
            self.db.execute(
                select(func.count(UserEvent.id)).where(
                    UserEvent.user_id == user.id,
                    UserEvent.event_type.in_(("action_failed", "repeated_attempt")),
                )
            ).scalar()
            or 0
        )
        completed_tutorials = (
            self.db.execute(
                select(func.count(TutorialProgress.id)).where(
                    TutorialProgress.user_id == user.id,
                    TutorialProgress.status == "completed",
                )
            ).scalar()
            or 0
        )

        structured_context = {
            "feature_key": payload.feature_key,
            "page_path": payload.page_path,
            "skill_level": skill.current_level,
            "composite_score": skill.composite_score,
            "recent_error_count": int(recent_errors),
            "completed_tutorials_count": int(completed_tutorials),
            "user_question": payload.user_question.strip(),
        }

        start = time.perf_counter()
        provider = get_configured_provider()
        fallback_used = False
        provider_name = "fallback"

        if provider is not None:
            try:
                explanation = provider.generate(structured_context)
                provider_name = provider.name
            except Exception as exc:
                logger.warning("AI provider '%s' failed; using deterministic fallback: %s", provider.name, exc)
                explanation = DeterministicFallbackProvider().generate(structured_context)
                fallback_used = True
                provider_name = "fallback"
        else:
            explanation = DeterministicFallbackProvider().generate(structured_context)
            fallback_used = True

        latency_ms = int((time.perf_counter() - start) * 1000)

        record = AIExplanation(
            user_id=user.id,
            feature_key=payload.feature_key,
            skill_level=skill.current_level,
            provider=provider_name,
            request_context=structured_context,
            response_json=explanation.model_dump(),
            latency_ms=latency_ms,
        )
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)

        return AIExplainResponse(
            id=record.id,
            feature_key=record.feature_key,
            skill_level=record.skill_level,
            provider=record.provider,
            fallback_used=fallback_used,
            latency_ms=record.latency_ms,
            explanation=explanation,
        )
