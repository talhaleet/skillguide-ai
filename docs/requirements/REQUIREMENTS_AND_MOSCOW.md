# Requirements Specification & MoSCoW Prioritisation

## 1. Functional Requirements (FR)

| ID | Module | Requirement |
| :--- | :--- | :--- |
| **FR-01** | Authentication | Users can register, log in, log out, view/edit profile, and complete forgot/reset password flows with hashed passwords and JWT authentication. |
| **FR-02** | Assessment | Newly registered users complete a short, deterministic skill assessment quiz covering navigation, workspace concepts, projects, tasks, assignment, and progress tracking. |
| **FR-03** | Assessment | The system classifies initial proficiency using configurable thresholds (Beginner `0–39%`, Intermediate `40–74%`, Expert `75–100%`) and displays a transparent explanation and review screen. |
| **FR-04** | TaskFlow | Users can create, edit, and view projects; create, edit, assign, and change status of tasks; manage team members; track project progress; view notifications; and update workspace settings with full DB persistence. |
| **FR-05** | Adaptive Assistant | A contextual side panel inside TaskFlow detects the active route/feature and user skill level, presenting distinct guidance for Beginner, Intermediate, and Expert users. |
| **FR-06** | User Control | Users can Skip, Dismiss, navigate Next/Previous, Show Again, or manually request Help at any time; tutorials never trap or block core TaskFlow actions. |
| **FR-07** | Behaviour Tracking | The system records privacy-safe interaction events (page visits, feature use, task completion time, failed actions, repeated attempts, help requests, tutorial skips/completions/dismissals) with a clear privacy notice. |
| **FR-08** | Dynamic Skill Engine | A deterministic weighted scoring engine (Assessment 35%, Completion 25%, Error Rate 15%, Task Time 15%, Help Requests 10%) refines skill levels after a minimum sample threshold, logs `skill_history`, and explains every level change. |
| **FR-09** | Tutorial Engine | Reusable feature tutorials support steps, expected actions, completion conditions, checklists, tooltips, and persistent per-user progress. |
| **FR-10** | AI Explanations | An optional modular AI layer (Groq, Gemini, Ollama) generates structured, Pydantic-validated contextual explanations with automatic deterministic fallbacks when unavailable. |
| **FR-11** | Analytics | Users view a personal learning dashboard (skill level, progression history, completed/remaining tutorials, feature usage, achievements). Admins view cohort analytics (user counts, tier distribution, completion rates, time to first success, help frequency, common errors). |
| **FR-12** | Feedback | Users can submit contextual usability feedback and System Usability Scale (SUS) responses stored in PostgreSQL. |

---

## 2. Non-Functional Requirements (NFR)

| ID | Category | Requirement |
| :--- | :--- | :--- |
| **NFR-01** | Accessibility | Conform to **WCAG 2.2 AA** (minimum 4.5:1 normal text contrast, 3:1 UI component contrast, full keyboard navigation, visible focus rings, ARIA landmarks/labels). |
| **NFR-02** | Usability | Light-first, minimal SaaS UI inspired by Linear/Notion/Stripe with consistent spacing, clear loading/empty/error/success states, and responsive desktop/tablet/mobile layouts. |
| **NFR-03** | Security | Passwords hashed with bcrypt/Argon2; JWT verification on protected routes; zero secrets in source code; strict CORS; parameterized SQLAlchemy queries. |
| **NFR-04** | Privacy | Behaviour tracking never captures passwords, form field text, or unnecessary PII; users are explicitly informed via a privacy disclosure and profile settings. |
| **NFR-05** | Reliability & Determinism | Core application, auth, TaskFlow, and skill scoring must operate 100% deterministically without any dependency on external LLM availability. |
| **NFR-06** | Maintainability | Independent `frontend/` and `backend/` applications; layered backend (`routers -> services -> repositories -> models`); Alembic migrations; automated test suites. |
| **NFR-07** | Performance | Core API responses `< 300ms` p95 (excluding optional LLM calls, which have strict timeouts and instant fallback). |

---

## 3. MoSCoW Prioritisation

### Must Have
- Independent React (TS/Vite/Tailwind) frontend and FastAPI + Neon PostgreSQL backend with Alembic migrations.
- Module A: Full JWT Auth, protected routes, profile, password reset.
- Module B: Initial Skill Assessment quiz, deterministic thresholds, result review.
- TaskFlow core workspace: Dashboard, Projects, Tasks (CRUD + status + assignment), Team Members, Progress, Notifications, Settings.
- Module C & F: Contextual Adaptive Onboarding Side Panel with Beginner/Intermediate/Expert differentiated tutorials and Skip/Dismiss/Show Again/Manual Help controls.
- Module D & E: Privacy-safe Behaviour Tracking + Deterministic Dynamic Skill Engine with minimum sample guardrail, `skill_history`, and explainability.
- Module H: User & Admin Analytics Dashboards backed by real PostgreSQL data.

### Should Have
- Module G: Optional LLM Explanation Generator supporting Groq (primary configured), Google Gemini, and local Ollama with strict Pydantic validation and deterministic fallback.
- In-app contextual feedback & SUS survey capture form.
- Comprehensive automated backend (`pytest`) and frontend test suites.

### Could Have
- Optional dark mode toggle in user settings (secondary to light-first theme).
- Keyboard shortcut cheat-sheet modal for Intermediate/Expert users.
- CSV export of anonymized Admin analytics for HCI evaluation reporting.

### Won't Have (This Semester Release)
- Real-time multi-user WebSocket collaborative editing.
- Billing, subscriptions, or third-party OAuth SSO providers.
- Autonomous LLM agents that modify database records or permissions directly.
