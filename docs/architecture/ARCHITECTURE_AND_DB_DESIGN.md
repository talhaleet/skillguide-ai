# SkillGuide AI — System Architecture & Database Design

## 1. High-Level Architecture

SkillGuide AI is structured as a monorepo containing two completely independent applications:

- **`frontend/`**: React + TypeScript + Vite + Tailwind CSS SPA communicating solely via HTTPS/JSON REST APIs (Axios) with JWT Bearer authentication.
- **`backend/`**: Python 3.12 + FastAPI + SQLAlchemy 2.0 + Alembic REST API backed by **Neon PostgreSQL**.

### Architectural Principles
1. **Strict Separation of Concerns**: `routers -> services -> repositories -> models`. Route handlers contain zero business logic.
2. **Deterministic Source of Truth**: Skill scoring, thresholds, permissions, and tutorial state are 100% deterministic in PostgreSQL/Python.
3. **Optional Modular AI Layer**: `AIProvider` abstract interface with `GroqProvider`, `GeminiProvider`, `OllamaProvider`, and `DeterministicFallbackProvider`. All AI outputs are validated against strict Pydantic schemas and cached in `ai_explanations`.
4. **Privacy-by-Design Behaviour Tracking**: Only structural interaction events (route, feature key, duration, outcome, error code) are stored—never passwords, form text values, or PII.

---

## 2. Backend Module Layout

```text
backend/app/
├── main.py                  # FastAPI app factory, CORS, exception handlers, /health
├── core/
│   ├── config.py            # Pydantic Settings (reads .env, configurable weights/thresholds)
│   ├── database.py          # SQLAlchemy engine & session dependency (Neon PostgreSQL)
│   ├── security.py          # Password hashing (bcrypt/Argon2) & JWT create/verify
│   └── exceptions.py        # Consistent JSON error envelope & handlers
├── api/v1/
│   ├── router.py            # Aggregates all v1 routers
│   ├── auth.py              # Register, login, logout, refresh, forgot/reset password
│   ├── users.py             # Profile, privacy consent, onboarding preferences
│   ├── assessments.py       # Quiz questions, submission, result review
│   ├── skills.py            # Current skill profile, contributing signals, history
│   ├── events.py            # Behaviour event ingestion (batch/single)
│   ├── tutorials.py         # Contextual tutorial recommendations, progress, skip/dismiss
│   ├── ai.py                # Contextual explanation endpoint (structured + fallback)
│   ├── projects.py          # TaskFlow projects CRUD & progress
│   ├── tasks.py             # TaskFlow tasks CRUD, status transitions, assignment
│   ├── team.py              # TaskFlow team members & workspace notifications/settings
│   ├── analytics.py         # User learning dashboard & Admin cohort analytics
│   └── feedback.py          # User feedback & SUS survey submission
├── models/                  # SQLAlchemy ORM models
├── schemas/                 # Pydantic v2 request/response & AI output schemas
├── services/                # Business logic (skill_engine.py, assessment_service.py, etc.)
├── repositories/            # Data access layer
└── ai/                      # Provider abstraction (base, groq, gemini, ollama, fallback)
```

---

## 3. Database Schema (Neon PostgreSQL)

### Entity-Relationship Overview

```mermaid
erDiagram
    users ||--|| user_profiles : has
    users ||--|| skill_profiles : has
    users ||--o{ skill_history : records
    users ||--o{ assessments : completes
    assessments ||--o{ assessment_answers : contains
    assessment_questions ||--o{ assessment_answers : answered_by
    users ||--o{ projects : owns
    projects ||--o{ tasks : contains
    projects ||--o{ team_members : has
    users ||--o{ team_members : belongs_to
    users ||--o{ tasks : assigned_to
    users ||--o{ user_events : generates
    tutorials ||--o{ tutorial_steps : has
    users ||--o{ tutorial_progress : tracks
    tutorials ||--o{ tutorial_progress : tracked_in
    users ||--o{ ai_explanations : requests
    users ||--o{ feedback : submits
```

### Normalized Tables (17 Core Entities)

1. **`users`**: `id (UUID PK)`, `email (UNIQUE, INDEX)`, `password_hash`, `role (user|admin)`, `is_active`, `is_verified`, `created_at`, `updated_at`.
2. **`user_profiles`**: `id (UUID PK)`, `user_id (FK -> users.id UNIQUE)`, `full_name`, `job_role`, `avatar_url`, `tracking_consent (BOOL)`, `assistant_visible (BOOL)`, `theme (light|dark)`, `notifications_enabled (BOOL)`, `created_at`, `updated_at`.
3. **`assessment_questions`**: `id (UUID PK)`, `category (navigation|workspace|projects|tasks|assignment|progress)`, `prompt`, `options_json (JSONB)`, `correct_option_index`, `weight (FLOAT)`, `order_index`, `is_active`, `created_at`.
4. **`assessments`**: `id (UUID PK)`, `user_id (FK -> users.id, INDEX)`, `raw_score`, `max_score`, `percentage`, `assigned_level (beginner|intermediate|expert)`, `explanation`, `completed_at`.
5. **`assessment_answers`**: `id (UUID PK)`, `assessment_id (FK -> assessments.id, INDEX)`, `question_id (FK -> assessment_questions.id)`, `selected_option_index`, `is_correct`, `time_spent_ms`.
6. **`skill_profiles`**: `id (UUID PK)`, `user_id (FK -> users.id UNIQUE)`, `current_level (beginner|intermediate|expert)`, `composite_score (0-100)`, `assessment_score`, `completion_score`, `error_score`, `help_score`, `time_score`, `sample_count`, `last_evaluated_at`, `updated_at`.
7. **`skill_history`**: `id (UUID PK)`, `user_id (FK -> users.id, INDEX)`, `previous_level`, `new_level`, `previous_score`, `new_score`, `reason`, `signals_snapshot (JSONB)`, `created_at`.
8. **`projects`**: `id (UUID PK)`, `owner_id (FK -> users.id, INDEX)`, `name`, `key`, `description`, `status (active|completed|archived)`, `created_at`, `updated_at`.
9. **`team_members`**: `id (UUID PK)`, `project_id (FK -> projects.id, INDEX)`, `user_id (FK -> users.id, NULLABLE)`, `display_name`, `email`, `member_role (owner|member|viewer)`, `created_at`.
10. **`tasks`**: `id (UUID PK)`, `project_id (FK -> projects.id, INDEX)`, `assignee_id (FK -> team_members.id, NULLABLE)`, `title`, `description`, `status (todo|in_progress|review|done)`, `priority (low|medium|high)`, `due_date`, `created_by (FK -> users.id)`, `created_at`, `updated_at`.
11. **`user_events`**: `id (UUID PK)`, `user_id (FK -> users.id, INDEX)`, `event_type (page_visit|feature_use|task_start|task_complete|action_failed|repeated_attempt|help_request|tutorial_skip|tutorial_complete|guidance_dismiss)`, `page_path`, `feature_key`, `duration_ms`, `metadata_json (JSONB)`, `created_at (INDEX)`.
12. **`tutorials`**: `id (UUID PK)`, `slug (UNIQUE)`, `title`, `description`, `target_level (beginner|intermediate|expert)`, `feature_key (INDEX)`, `format (walkthrough|tooltip|checklist|hint)`, `estimated_minutes`, `order_index`, `is_active`, `created_at`.
13. **`tutorial_steps`**: `id (UUID PK)`, `tutorial_id (FK -> tutorials.id, INDEX)`, `step_number`, `title`, `explanation`, `expected_action`, `completion_condition_json (JSONB)`, `target_selector`, `hint_text`.
14. **`tutorial_progress`**: `id (UUID PK)`, `user_id (FK -> users.id, INDEX)`, `tutorial_id (FK -> tutorials.id, INDEX)`, `status (not_started|in_progress|completed|skipped|dismissed)`, `current_step`, `started_at`, `completed_at`, `updated_at`, `UNIQUE(user_id, tutorial_id)`.
15. **`ai_explanations`**: `id (UUID PK)`, `user_id (FK -> users.id, INDEX)`, `feature_key`, `skill_level`, `provider (groq|gemini|ollama|fallback)`, `request_context (JSONB)`, `response_json (JSONB)`, `latency_ms`, `created_at`.
16. **`feedback`**: `id (UUID PK)`, `user_id (FK -> users.id, INDEX)`, `context_page`, `rating (1-5)`, `category (usability|guidance|bug|suggestion)`, `comment`, `sus_scores_json (JSONB, NULLABLE)`, `created_at`.
17. **`system_settings`**: `key (VARCHAR PK)`, `value_json (JSONB)`, `description`, `updated_at` (stores configurable thresholds, scoring weights, minimum sample counts, and active AI provider).

*(Password reset tokens will be stored in a dedicated `password_reset_tokens` table with hashed tokens and expiration timestamps.)*

---

## 4. Deterministic Skill Estimation Formula

Each signal is normalized to `[0, 100]`:

- `S_assessment` (weight `0.35`): Initial quiz percentage (`0–100`).
- `S_completion` (weight `0.25`): Ratio of completed TaskFlow/tutorial tasks to attempted tasks (`0–100`).
- `S_error` (weight `0.15`): `100 * (1 - min(error_rate, 1.0))` where `error_rate = (failed_actions + repeated_attempts) / max(total_actions, 1)`.
- `S_help` (weight `0.10`): `100 * (1 - min(help_requests / max(total_tasks, 1), 1.0))`.
- `S_time` (weight `0.15`): Speed efficiency relative to baseline task duration, clamped to `[0, 100]`.

```text
composite_score = 0.35 * S_assessment
                + 0.25 * S_completion
                + 0.15 * S_error
                + 0.10 * S_help
                + 0.15 * S_time
```

### Classification & Anti-Oscillation Guardrails
- **Thresholds** (configurable in `system_settings`):
  - `Beginner`: `0 – 39.99`
  - `Intermediate`: `40 – 74.99`
  - `Expert`: `75 – 100`
- **Minimum Sample Requirement**: Level changes from behavioural signals only trigger after at least **5 tracked task/feature interactions** (configurable), with a **3-point hysteresis buffer** near boundaries so a single fast or slow action never causes erratic level flipping.
- Every level change writes a row to `skill_history` with a human-readable explanation surfaced in the UI.
