from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.intelligence import SystemSetting
from app.models.onboarding import SkillHistory, SkillProfile, UserEvent
from app.models.taskflow import Notification
from app.models.user import User

DEFAULT_SKILL_WEIGHTS = {
    "assessment": 0.35,
    "completion": 0.25,
    "error": 0.15,
    "help": 0.10,
    "time": 0.15,
}

DEFAULT_SKILL_THRESHOLDS = {
    "beginner_max": settings.SKILL_BEGINNER_MAX,
    "intermediate_max": settings.SKILL_INTERMEDIATE_MAX,
    "min_samples": settings.SKILL_MIN_SAMPLES,
    "hysteresis": settings.SKILL_HYSTERESIS,
}

BEHAVIORAL_EVENT_TYPES = {
    "task_complete",
    "tutorial_complete",
    "action_failed",
    "repeated_attempt",
    "help_request",
    "tutorial_skip",
}


class SkillEstimationEngine:
    """
    Transparent, deterministic skill estimation engine.
    Computes normalized [0, 100] signals from assessment + real interaction events,
    enforces minimum sample guardrails and hysteresis, and logs every level change.
    """

    def __init__(self, db: Session):
        self.db = db

    def ensure_default_settings(self) -> tuple[dict[str, float], dict[str, float]]:
        weights_row = self.db.get(SystemSetting, "skill_weights")
        if not weights_row:
            weights_row = SystemSetting(
                key="skill_weights",
                value_json=DEFAULT_SKILL_WEIGHTS,
                description="Configurable weights for composite deterministic skill scoring.",
            )
            self.db.add(weights_row)

        thresholds_row = self.db.get(SystemSetting, "skill_thresholds")
        if not thresholds_row:
            thresholds_row = SystemSetting(
                key="skill_thresholds",
                value_json=DEFAULT_SKILL_THRESHOLDS,
                description="Skill classification boundaries, minimum sample count, and hysteresis buffer.",
            )
            self.db.add(thresholds_row)

        self.db.flush()
        return weights_row.value_json, thresholds_row.value_json

    def recalculate_for_user(self, user: User) -> tuple[SkillProfile, bool]:
        """Recalculate composite skill score & level. Returns (SkillProfile, level_changed)."""
        weights, thresholds = self.ensure_default_settings()

        profile = self.db.execute(
            select(SkillProfile).where(SkillProfile.user_id == user.id)
        ).scalar_one_or_none()
        if not profile:
            profile = SkillProfile(user_id=user.id, current_level="beginner", composite_score=0.0)
            self.db.add(profile)
            self.db.flush()

        events = (
            self.db.execute(
                select(UserEvent)
                .where(
                    UserEvent.user_id == user.id,
                    UserEvent.event_type.in_(BEHAVIORAL_EVENT_TYPES),
                )
                .order_by(UserEvent.created_at.desc())
                .limit(200)
            )
            .scalars()
            .all()
        )

        sample_count = len(events)
        completed_count = sum(1 for e in events if e.event_type in ("task_complete", "tutorial_complete"))
        failed_count = sum(1 for e in events if e.event_type in ("action_failed", "repeated_attempt"))
        help_count = sum(1 for e in events if e.event_type == "help_request")
        skip_count = sum(1 for e in events if e.event_type == "tutorial_skip")

        # 1. Assessment signal (0..100)
        s_assessment = float(profile.assessment_score)

        # 2. Completion signal (0..100)
        attempted = completed_count + failed_count + skip_count
        if attempted > 0:
            s_completion = round((completed_count / attempted) * 100.0, 2)
        else:
            s_completion = 50.0

        # 3. Error signal (100 = 0 errors, 0 = 100% errors)
        if sample_count > 0:
            error_rate = min(failed_count / sample_count, 1.0)
            s_error = round((1.0 - error_rate) * 100.0, 2)
        else:
            s_error = 100.0

        # 4. Help request signal (fewer help requests -> higher independence score)
        if sample_count > 0:
            help_ratio = min(help_count / sample_count, 1.0)
            s_help = round((1.0 - help_ratio) * 100.0, 2)
        else:
            s_help = 100.0

        # 5. Task completion time efficiency (baseline = 15,000 ms)
        timed = [e.duration_ms for e in events if e.event_type == "task_complete" and e.duration_ms and e.duration_ms > 0]
        if timed:
            avg_ms = sum(timed) / len(timed)
            # <= 5s -> 100, 15s -> 70, >= 45s -> 20
            ratio = max(0.0, min(1.0, (45000.0 - avg_ms) / 40000.0))
            s_time = round(20.0 + ratio * 80.0, 2)
        else:
            s_time = 60.0 if completed_count > 0 else 50.0

        composite = round(
            float(weights["assessment"]) * s_assessment
            + float(weights["completion"]) * s_completion
            + float(weights["error"]) * s_error
            + float(weights["help"]) * s_help
            + float(weights["time"]) * s_time,
            2,
        )

        prev_level = profile.current_level
        prev_score = profile.composite_score
        min_samples = int(thresholds.get("min_samples", 5))
        beginner_max = float(thresholds.get("beginner_max", 39.99))
        intermediate_max = float(thresholds.get("intermediate_max", 74.99))
        hysteresis = float(thresholds.get("hysteresis", 3.0))

        new_level = prev_level
        if sample_count >= min_samples:
            new_level = self._apply_hysteresis_classification(
                current_level=prev_level,
                score=composite,
                beginner_max=beginner_max,
                intermediate_max=intermediate_max,
                hysteresis=hysteresis,
            )

        profile.completion_score = s_completion
        profile.error_score = s_error
        profile.help_score = s_help
        profile.time_score = s_time
        profile.sample_count = sample_count
        profile.composite_score = composite if sample_count > 0 else s_assessment
        profile.current_level = new_level
        profile.last_evaluated_at = datetime.now(timezone.utc)

        level_changed = new_level != prev_level
        if level_changed:
            direction = "upgraded" if self._tier_rank(new_level) > self._tier_rank(prev_level) else "adjusted"
            reason = (
                f"Skill level {direction} from {prev_level.capitalize()} to {new_level.capitalize()} "
                f"(composite score {composite:.1f}/100 across {sample_count} tracked interactions: "
                f"completion {s_completion:.0f}%, low-error {s_error:.0f}%, independence {s_help:.0f}%)."
            )
            self.db.add(
                SkillHistory(
                    user_id=user.id,
                    previous_level=prev_level,
                    new_level=new_level,
                    previous_score=prev_score,
                    new_score=composite,
                    reason=reason,
                    signals_snapshot={
                        "assessment_score": s_assessment,
                        "completion_score": s_completion,
                        "error_score": s_error,
                        "help_score": s_help,
                        "time_score": s_time,
                        "sample_count": sample_count,
                    },
                )
            )
            self.db.add(
                Notification(
                    user_id=user.id,
                    title=f"Skill level updated: {new_level.capitalize()}",
                    message=reason,
                    category="skill",
                )
            )
            if new_level == "expert":
                user.profile.assistant_visible = False
            elif new_level == "beginner":
                user.profile.assistant_visible = True

        self.db.commit()
        self.db.refresh(profile)
        return profile, level_changed

    @staticmethod
    def _apply_hysteresis_classification(
        *,
        current_level: str,
        score: float,
        beginner_max: float,
        intermediate_max: float,
        hysteresis: float,
    ) -> str:
        if current_level == "beginner":
            if score >= intermediate_max + hysteresis:
                return "expert"
            if score >= beginner_max + hysteresis:
                return "intermediate"
            return "beginner"

        if current_level == "intermediate":
            if score >= intermediate_max + hysteresis:
                return "expert"
            if score <= beginner_max - hysteresis:
                return "beginner"
            return "intermediate"

        # expert
        if score <= beginner_max - hysteresis:
            return "beginner"
        if score <= intermediate_max - hysteresis:
            return "intermediate"
        return "expert"

    @staticmethod
    def _tier_rank(level: str) -> int:
        return {"beginner": 0, "intermediate": 1, "expert": 2}.get(level, 0)
