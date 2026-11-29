from datetime import datetime, timezone

from fastapi import status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.config import settings
from app.core.exceptions import AppException
from app.models.onboarding import (
    Assessment,
    AssessmentAnswer,
    AssessmentQuestion,
    ContactMessage,
    SkillHistory,
    SkillProfile,
    Tutorial,
    TutorialProgress,
    UserEvent,
)
from app.models.taskflow import Notification
from app.models.user import User
from app.schemas.onboarding import (
    AssessmentAnswerReview,
    AssessmentQuestionPublic,
    AssessmentResultResponse,
    AssessmentSubmitRequest,
    ContactCreateRequest,
    ContactCreateResponse,
    SkillHistoryItem,
    SkillProfileResponse,
    TutorialProgressUpdate,
    TutorialStepResponse,
    TutorialWithProgressResponse,
    UserEventCreate,
    UserEventResponse,
)
from app.services.seed_service import ensure_seed_data
from app.services.skill_engine import BEHAVIORAL_EVENT_TYPES, SkillEstimationEngine


class OnboardingService:
    def __init__(self, db: Session):
        self.db = db

    def get_assessment_questions(self) -> list[AssessmentQuestionPublic]:
        ensure_seed_data(self.db)
        stmt = (
            select(AssessmentQuestion)
            .where(AssessmentQuestion.is_active.is_(True))
            .order_by(AssessmentQuestion.order_index.asc())
        )
        questions = self.db.execute(stmt).scalars().all()
        return [AssessmentQuestionPublic.model_validate(q) for q in questions]

    def submit_assessment(self, user: User, payload: AssessmentSubmitRequest) -> AssessmentResultResponse:
        ensure_seed_data(self.db)
        questions = (
            self.db.execute(
                select(AssessmentQuestion)
                .where(AssessmentQuestion.is_active.is_(True))
                .order_by(AssessmentQuestion.order_index.asc())
            )
            .scalars()
            .all()
        )
        q_map = {q.id: q for q in questions}
        if not q_map:
            raise AppException("Assessment questions are unavailable.", status.HTTP_500_INTERNAL_SERVER_ERROR, "NO_QUESTIONS")

        raw_score = 0.0
        max_score = sum(q.weight for q in questions)
        answer_models: list[AssessmentAnswer] = []
        reviews: list[AssessmentAnswerReview] = []

        submitted_by_qid = {a.question_id: a for a in payload.answers}

        for q in questions:
            sub = submitted_by_qid.get(q.id)
            selected = sub.selected_option_index if sub else -1
            is_correct = selected == q.correct_option_index
            if is_correct:
                raw_score += q.weight

            answer_models.append(
                AssessmentAnswer(
                    question_id=q.id,
                    selected_option_index=selected,
                    is_correct=is_correct,
                    time_spent_ms=sub.time_spent_ms if sub else 0,
                )
            )
            reviews.append(
                AssessmentAnswerReview(
                    question_id=q.id,
                    category=q.category,
                    prompt=q.prompt,
                    options=list(q.options_json),
                    selected_option_index=selected,
                    correct_option_index=q.correct_option_index,
                    is_correct=is_correct,
                    explanation=q.explanation,
                )
            )

        percentage = round((raw_score / max_score) * 100, 2) if max_score > 0 else 0.0
        assigned_level, explanation = self._classify_initial_score(percentage)

        assessment = Assessment(
            user_id=user.id,
            raw_score=raw_score,
            max_score=max_score,
            percentage=percentage,
            assigned_level=assigned_level,
            explanation=explanation,
        )
        assessment.answers = answer_models
        self.db.add(assessment)

        # Initialize or update SkillProfile
        profile = self.db.execute(
            select(SkillProfile).where(SkillProfile.user_id == user.id)
        ).scalar_one_or_none()
        prev_level = profile.current_level if profile else None
        prev_score = profile.composite_score if profile else None

        if not profile:
            profile = SkillProfile(
                user_id=user.id,
                current_level=assigned_level,
                composite_score=percentage,
                assessment_score=percentage,
            )
            self.db.add(profile)
        else:
            profile.current_level = assigned_level
            profile.assessment_score = percentage
            profile.composite_score = percentage
            profile.last_evaluated_at = datetime.now(timezone.utc)

        self.db.add(
            SkillHistory(
                user_id=user.id,
                previous_level=prev_level,
                new_level=assigned_level,
                previous_score=prev_score,
                new_score=percentage,
                reason=f"Initial skill assessment completed with {percentage:.0f}% accuracy.",
                signals_snapshot={"assessment_score": percentage},
            )
        )

        # Mark onboarding assessment completed on user_profile
        user.profile.onboarding_completed = True
        if assigned_level == "expert":
            user.profile.assistant_visible = False
        else:
            user.profile.assistant_visible = True

        self.db.add(
            Notification(
                user_id=user.id,
                title=f"Initial level set: {assigned_level.capitalize()}",
                message=explanation,
                category="skill",
            )
        )

        self.db.commit()
        self.db.refresh(assessment)

        return AssessmentResultResponse(
            id=assessment.id,
            raw_score=assessment.raw_score,
            max_score=assessment.max_score,
            percentage=assessment.percentage,
            assigned_level=assessment.assigned_level,
            explanation=assessment.explanation,
            completed_at=assessment.completed_at,
            reviews=reviews,
        )

    def get_latest_assessment(self, user: User) -> AssessmentResultResponse | None:
        stmt = (
            select(Assessment)
            .options(selectinload(Assessment.answers))
            .where(Assessment.user_id == user.id)
            .order_by(Assessment.completed_at.desc())
            .limit(1)
        )
        assessment = self.db.execute(stmt).scalar_one_or_none()
        if not assessment:
            return None

        questions = (
            self.db.execute(
                select(AssessmentQuestion).order_by(AssessmentQuestion.order_index.asc())
            )
            .scalars()
            .all()
        )
        q_map = {q.id: q for q in questions}
        reviews: list[AssessmentAnswerReview] = []
        for ans in assessment.answers:
            q = q_map.get(ans.question_id)
            if not q:
                continue
            reviews.append(
                AssessmentAnswerReview(
                    question_id=q.id,
                    category=q.category,
                    prompt=q.prompt,
                    options=list(q.options_json),
                    selected_option_index=ans.selected_option_index,
                    correct_option_index=q.correct_option_index,
                    is_correct=ans.is_correct,
                    explanation=q.explanation,
                )
            )
        return AssessmentResultResponse(
            id=assessment.id,
            raw_score=assessment.raw_score,
            max_score=assessment.max_score,
            percentage=assessment.percentage,
            assigned_level=assessment.assigned_level,
            explanation=assessment.explanation,
            completed_at=assessment.completed_at,
            reviews=reviews,
        )

    def get_skill_profile(self, user: User) -> SkillProfileResponse:
        profile = self.db.execute(
            select(SkillProfile).where(SkillProfile.user_id == user.id)
        ).scalar_one_or_none()
        if not profile:
            profile = SkillProfile(user_id=user.id, current_level="beginner", composite_score=0.0)
            self.db.add(profile)
            self.db.commit()
            self.db.refresh(profile)

        history = (
            self.db.execute(
                select(SkillHistory)
                .where(SkillHistory.user_id == user.id)
                .order_by(SkillHistory.created_at.desc())
                .limit(20)
            )
            .scalars()
            .all()
        )
        return SkillProfileResponse(
            current_level=profile.current_level,
            composite_score=profile.composite_score,
            assessment_score=profile.assessment_score,
            completion_score=profile.completion_score,
            error_score=profile.error_score,
            help_score=profile.help_score,
            time_score=profile.time_score,
            sample_count=profile.sample_count,
            last_evaluated_at=profile.last_evaluated_at,
            history=[SkillHistoryItem.model_validate(h) for h in history],
        )

    def track_event(self, user: User, payload: UserEventCreate) -> UserEventResponse:
        if not user.profile.tracking_consent:
            return UserEventResponse(
                id="consent-disabled",
                event_type=payload.event_type,
                page_path=payload.page_path,
                feature_key=payload.feature_key,
                duration_ms=payload.duration_ms,
                created_at=datetime.now(timezone.utc),
            )

        # Strip any potentially sensitive keys defensively
        safe_meta = {
            k: v
            for k, v in payload.metadata_json.items()
            if k.lower() not in ("password", "token", "secret", "email", "authorization")
        }
        event = UserEvent(
            user_id=user.id,
            event_type=payload.event_type,
            page_path=payload.page_path,
            feature_key=payload.feature_key,
            duration_ms=payload.duration_ms,
            metadata_json=safe_meta,
        )
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)

        if payload.event_type in BEHAVIORAL_EVENT_TYPES:
            SkillEstimationEngine(self.db).recalculate_for_user(user)

        return UserEventResponse.model_validate(event)

    def get_contextual_tutorials(
        self,
        user: User,
        feature_key: str | None = None,
    ) -> list[TutorialWithProgressResponse]:
        ensure_seed_data(self.db)
        skill = self.get_skill_profile(user)
        target_level = skill.current_level

        stmt = (
            select(Tutorial)
            .options(selectinload(Tutorial.steps))
            .where(Tutorial.is_active.is_(True))
            .order_by(Tutorial.order_index.asc())
        )
        if feature_key:
            stmt = stmt.where(Tutorial.feature_key == feature_key)

        all_matching = self.db.execute(stmt).scalars().all()
        # Prefer tutorials matching the user's current level; fall back to feature tutorials if none for that tier
        level_matched = [t for t in all_matching if t.target_level == target_level]
        selected = level_matched if level_matched else all_matching

        progress_rows = (
            self.db.execute(
                select(TutorialProgress).where(TutorialProgress.user_id == user.id)
            )
            .scalars()
            .all()
        )
        prog_map = {p.tutorial_id: p for p in progress_rows}

        results: list[TutorialWithProgressResponse] = []
        for t in selected:
            prog = prog_map.get(t.id)
            results.append(
                TutorialWithProgressResponse(
                    id=t.id,
                    slug=t.slug,
                    title=t.title,
                    description=t.description,
                    target_level=t.target_level,
                    feature_key=t.feature_key,
                    format=t.format,
                    estimated_minutes=t.estimated_minutes,
                    status=prog.status if prog else "not_started",
                    current_step=prog.current_step if prog else 1,
                    steps=[TutorialStepResponse.model_validate(s) for s in t.steps],
                )
            )
        return results

    def update_tutorial_progress(
        self,
        user: User,
        tutorial_id: str,
        payload: TutorialProgressUpdate,
    ) -> TutorialWithProgressResponse:
        tutorial = self.db.execute(
            select(Tutorial).options(selectinload(Tutorial.steps)).where(Tutorial.id == tutorial_id)
        ).scalar_one_or_none()
        if not tutorial:
            raise AppException("Tutorial not found.", status.HTTP_404_NOT_FOUND, "TUTORIAL_NOT_FOUND")

        prog = self.db.execute(
            select(TutorialProgress).where(
                TutorialProgress.user_id == user.id, TutorialProgress.tutorial_id == tutorial_id
            )
        ).scalar_one_or_none()
        now = datetime.now(timezone.utc)
        if not prog:
            prog = TutorialProgress(
                user_id=user.id,
                tutorial_id=tutorial_id,
                status=payload.status,
                current_step=payload.current_step,
                started_at=now,
                completed_at=now if payload.status == "completed" else None,
            )
            self.db.add(prog)
        else:
            prog.status = payload.status
            prog.current_step = payload.current_step
            if not prog.started_at:
                prog.started_at = now
            if payload.status == "completed":
                prog.completed_at = now

        # Also record privacy-safe interaction event when consent is enabled
        if user.profile.tracking_consent and payload.status in ("completed", "skipped", "dismissed"):
            event_map = {
                "completed": "tutorial_complete",
                "skipped": "tutorial_skip",
                "dismissed": "guidance_dismiss",
            }
            self.db.add(
                UserEvent(
                    user_id=user.id,
                    event_type=event_map[payload.status],
                    page_path=f"/{tutorial.feature_key}",
                    feature_key=tutorial.feature_key,
                    metadata_json={"tutorial_slug": tutorial.slug},
                )
            )

        self.db.commit()

        if user.profile.tracking_consent and payload.status in ("completed", "skipped"):
            SkillEstimationEngine(self.db).recalculate_for_user(user)

        return TutorialWithProgressResponse(
            id=tutorial.id,
            slug=tutorial.slug,
            title=tutorial.title,
            description=tutorial.description,
            target_level=tutorial.target_level,
            feature_key=tutorial.feature_key,
            format=tutorial.format,
            estimated_minutes=tutorial.estimated_minutes,
            status=prog.status,
            current_step=prog.current_step,
            steps=[TutorialStepResponse.model_validate(s) for s in tutorial.steps],
        )

    def submit_contact_message(self, payload: ContactCreateRequest) -> ContactCreateResponse:
        msg = ContactMessage(
            name=payload.name.strip(),
            email=payload.email.lower(),
            subject=payload.subject.strip(),
            category=payload.category,
            message=payload.message.strip(),
        )
        self.db.add(msg)
        self.db.commit()
        self.db.refresh(msg)
        return ContactCreateResponse(
            id=msg.id,
            message="Thank you for reaching out. Your message has been received and logged.",
            created_at=msg.created_at,
        )

    @staticmethod
    def _classify_initial_score(percentage: float) -> tuple[str, str]:
        if percentage <= settings.SKILL_BEGINNER_MAX:
            return (
                "beginner",
                f"You scored {percentage:.0f}%. SkillGuide AI has enabled step-by-step walkthroughs, plain-language guidance, and interactive checklists tailored for beginners.",
            )
        if percentage <= settings.SKILL_INTERMEDIATE_MAX:
            return (
                "intermediate",
                f"You scored {percentage:.0f}%. SkillGuide AI will show concise workflow tips and shortcuts while keeping basic explanations out of your way.",
            )
        return (
            "expert",
            f"You scored {percentage:.0f}%. SkillGuide AI will minimize interruptions and keep guidance collapsed unless you request help manually.",
        )
