from collections import Counter

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.intelligence import Feedback
from app.models.onboarding import SkillHistory, SkillProfile, Tutorial, TutorialProgress, UserEvent
from app.models.taskflow import Project, Task
from app.models.user import User
from app.schemas.analytics import (
    AchievementItem,
    AdminAnalyticsResponse,
    FeatureUsageItem,
    FeedbackCreateRequest,
    FeedbackResponse,
    RecentActivityItem,
    SkillProgressionPoint,
    TierDistributionItem,
    UserAnalyticsResponse,
)
from app.services.onboarding_service import OnboardingService
from app.services.seed_service import ensure_seed_data


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db

    def get_user_analytics(self, user: User) -> UserAnalyticsResponse:
        ensure_seed_data(self.db)
        skill = OnboardingService(self.db).get_skill_profile(user)

        history_rows = (
            self.db.execute(
                select(SkillHistory)
                .where(SkillHistory.user_id == user.id)
                .order_by(SkillHistory.created_at.asc())
            )
            .scalars()
            .all()
        )
        progression = [
            SkillProgressionPoint(
                timestamp=h.created_at,
                score=h.new_score,
                level=h.new_level,
                reason=h.reason,
            )
            for h in history_rows
        ]

        total_tutorials = (
            self.db.execute(
                select(func.count(Tutorial.id)).where(
                    Tutorial.is_active.is_(True),
                    Tutorial.target_level == skill.current_level,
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
        remaining = max(0, int(total_tutorials) - int(completed_tutorials))

        events = (
            self.db.execute(
                select(UserEvent)
                .where(UserEvent.user_id == user.id)
                .order_by(UserEvent.created_at.desc())
                .limit(200)
            )
            .scalars()
            .all()
        )
        feature_counts = Counter(e.feature_key for e in events if e.feature_key)
        most_used = [
            FeatureUsageItem(feature_key=k, count=v)
            for k, v in feature_counts.most_common(6)
        ]
        help_requests = sum(1 for e in events if e.event_type == "help_request")

        projects_count = (
            self.db.execute(select(func.count(Project.id)).where(Project.owner_id == user.id)).scalar() or 0
        )
        done_tasks_count = (
            self.db.execute(
                select(func.count(Task.id))
                .join(Project, Project.id == Task.project_id)
                .where(Project.owner_id == user.id, Task.status == "done")
            ).scalar()
            or 0
        )

        achievements = [
            AchievementItem(
                key="assessment_done",
                title="Skill Check Completed",
                description="Finished the initial onboarding skill assessment.",
                earned=bool(user.profile.onboarding_completed),
            ),
            AchievementItem(
                key="first_project",
                title="First Project Launched",
                description="Created at least one project in TaskFlow.",
                earned=int(projects_count) >= 1,
            ),
            AchievementItem(
                key="first_task_done",
                title="First Task Completed",
                description="Moved a TaskFlow task all the way to Done.",
                earned=int(done_tasks_count) >= 1,
            ),
            AchievementItem(
                key="first_tutorial",
                title="Guided Learner",
                description="Completed a contextual SkillGuide tutorial.",
                earned=int(completed_tutorials) >= 1,
            ),
            AchievementItem(
                key="level_up",
                title="Adaptive Progression",
                description="Reached Intermediate or Expert proficiency.",
                earned=skill.current_level in ("intermediate", "expert"),
            ),
        ]

        recent_activity = [
            RecentActivityItem(
                event_type=e.event_type,
                feature_key=e.feature_key or "workspace",
                page_path=e.page_path or "/",
                created_at=e.created_at,
            )
            for e in events[:12]
        ]

        return UserAnalyticsResponse(
            current_level=skill.current_level,
            composite_score=skill.composite_score,
            assessment_score=skill.assessment_score,
            completion_score=skill.completion_score,
            error_score=skill.error_score,
            help_score=skill.help_score,
            time_score=skill.time_score,
            sample_count=skill.sample_count,
            tutorials_completed=int(completed_tutorials),
            tutorials_total=int(total_tutorials),
            tutorials_remaining=remaining,
            help_requests_count=help_requests,
            total_events_count=len(events),
            skill_progression=progression,
            most_used_features=most_used,
            achievements=achievements,
            recent_activity=recent_activity,
        )

    def get_admin_analytics(self) -> AdminAnalyticsResponse:
        total_users = int(self.db.execute(select(func.count(User.id))).scalar() or 0)

        tier_rows = self.db.execute(
            select(SkillProfile.current_level, func.count(SkillProfile.id)).group_by(SkillProfile.current_level)
        ).all()
        tier_map = {level: int(cnt) for level, cnt in tier_rows}
        skill_distribution = [
            TierDistributionItem(level="beginner", count=tier_map.get("beginner", 0)),
            TierDistributionItem(level="intermediate", count=tier_map.get("intermediate", 0)),
            TierDistributionItem(level="expert", count=tier_map.get("expert", 0)),
        ]

        total_prog = int(self.db.execute(select(func.count(TutorialProgress.id))).scalar() or 0)
        completed_prog = int(
            self.db.execute(
                select(func.count(TutorialProgress.id)).where(TutorialProgress.status == "completed")
            ).scalar()
            or 0
        )
        completion_rate = round((completed_prog / total_prog) * 100.0, 1) if total_prog > 0 else 0.0

        # Average time to first task_complete from user created_at (real data only)
        users_rows = self.db.execute(select(User.id, User.created_at)).all()
        first_success_deltas: list[float] = []
        for uid, created_at in users_rows:
            first_ev = self.db.execute(
                select(UserEvent.created_at)
                .where(UserEvent.user_id == uid, UserEvent.event_type == "task_complete")
                .order_by(UserEvent.created_at.asc())
                .limit(1)
            ).scalar_one_or_none()
            if first_ev and created_at:
                delta = (first_ev - created_at).total_seconds()
                if delta >= 0:
                    first_success_deltas.append(delta)

        avg_ttfs = (
            round(sum(first_success_deltas) / len(first_success_deltas), 1)
            if first_success_deltas
            else None
        )

        total_events = int(self.db.execute(select(func.count(UserEvent.id))).scalar() or 0)
        total_help = int(
            self.db.execute(
                select(func.count(UserEvent.id)).where(UserEvent.event_type == "help_request")
            ).scalar()
            or 0
        )
        avg_help = round(total_help / total_users, 2) if total_users > 0 else 0.0

        error_rows = self.db.execute(
            select(UserEvent.feature_key, func.count(UserEvent.id))
            .where(UserEvent.event_type.in_(("action_failed", "repeated_attempt")))
            .group_by(UserEvent.feature_key)
            .order_by(func.count(UserEvent.id).desc())
            .limit(6)
        ).all()
        common_errors = [
            FeatureUsageItem(feature_key=fk or "unknown", count=int(cnt))
            for fk, cnt in error_rows
        ]

        feedback_count = int(self.db.execute(select(func.count(Feedback.id))).scalar() or 0)
        avg_rating_val = self.db.execute(select(func.avg(Feedback.rating))).scalar()
        avg_sus_val = self.db.execute(select(func.avg(Feedback.sus_score))).scalar()

        return AdminAnalyticsResponse(
            total_users=total_users,
            skill_distribution=skill_distribution,
            tutorial_completion_rate=completion_rate,
            avg_time_to_first_success_sec=avg_ttfs,
            total_help_requests=total_help,
            avg_help_requests_per_user=avg_help,
            common_errors=common_errors,
            total_events=total_events,
            feedback_count=feedback_count,
            avg_rating=round(float(avg_rating_val), 2) if avg_rating_val is not None else None,
            avg_sus_score=round(float(avg_sus_val), 1) if avg_sus_val is not None else None,
        )

    def submit_feedback(self, user: User, payload: FeedbackCreateRequest) -> FeedbackResponse:
        sus_score: float | None = None
        if payload.sus_scores is not None:
            sus_score = self.compute_sus_score(payload.sus_scores)

        record = Feedback(
            user_id=user.id,
            context_page=payload.context_page,
            rating=payload.rating,
            category=payload.category,
            comment=payload.comment.strip(),
            sus_scores_json=payload.sus_scores,
            sus_score=sus_score,
        )
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return FeedbackResponse.model_validate(record)

    def list_my_feedback(self, user: User) -> list[FeedbackResponse]:
        rows = (
            self.db.execute(
                select(Feedback)
                .where(Feedback.user_id == user.id)
                .order_by(Feedback.created_at.desc())
                .limit(20)
            )
            .scalars()
            .all()
        )
        return [FeedbackResponse.model_validate(r) for r in rows]

    @staticmethod
    def compute_sus_score(scores: list[int]) -> float:
        """Standard Brooke (1996) System Usability Scale formula (0-100)."""
        total = 0
        for idx, val in enumerate(scores):
            if idx % 2 == 0:
                total += val - 1
            else:
                total += 5 - val
        return round(total * 2.5, 1)
