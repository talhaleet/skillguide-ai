# SkillGuide AI — Project Status

> **Last Updated:** 2026-11-29  
> **Current Phase:** Phases 1–9 Complete (`v0.1.0`) — Ready for Live Render/Vercel Publishing & Real Participant Research/Evaluation  
> **Jira Project:** [SCRUM Project](https://pucit-team-hci-project.atlassian.net/jira/software/projects/SCRUM/summary)

---

## 1. Current Phase

**All 9 SDLC Phases Implemented & Verified (`v0.1.0`)**

- **Database:** Neon PostgreSQL 18.7 migrated live through `0004_feedback_table (head)` (18 tables, seeded with 6 assessment questions + 12 skill-tiered tutorials).
- **Backend (`backend/`):** Independent FastAPI REST API (`38` routes) with **11/11** `pytest` unit, integration, RBAC, fallback, and E2E tests passing.
- **Frontend (`frontend/`):** Independent React 19 + TypeScript + Vite + Tailwind CSS v4 SPA with public interactive website, JWT auth, TaskFlow workspace, adaptive assistant side panel, Recharts analytics, and SUS survey — strict `tsc -b && vite build` passes with 0 errors.
- **Deployment Configs (`deployment/` + `frontend/vercel.json`):** Ready for Render (backend) and Vercel (frontend).
- **HCI & Final Docs (`docs/`):** Complete research instruments, design specs, WCAG 2.2 AA audit, usability test plan, User Manual, Final Project Report, Presentation Outline, and 5-minute Demo Video Script.
- **Remaining Human Actions:** Connect Render & Vercel accounts using `deployment/DEPLOYMENT_GUIDE.md` and populate `04_USER_RESEARCH_FINDINGS.md` & `02_USABILITY_EVALUATION_RESULTS.md` after running real participant sessions.

---

## 2. Completed Tasks

- [x] Inspected workspace (`c:\Users\admin\OneDrive\Desktop\HCI_Project\skillguide-ai`).
- [x] Audited Git branch (`main`), remote (`origin -> https://github.com/talhaleet/skillguide-ai.git`), local commit history, and remote refs (remote is currently empty).
- [x] Verified local toolchain: Python `3.12.6`, Node.js `v24.15.0`, npm `11.12.1`, Git `2.50.1`, `uv 0.11.29`.
- [x] Verified `backend/.env` keys (Neon PostgreSQL `DATABASE_URL`, JWT `SECRET_KEY`, SMTP mail settings, `GROQ_API_KEY`, `GROQ_MODEL`) without exposing secret values.
- [x] Created root `.gitignore` and `backend/.env.example`.
- [x] Authored interactive `README.md`.
- [x] Documented system architecture, database ER schema, deterministic skill scoring model, and API structure in `docs/architecture/ARCHITECTURE_AND_DB_DESIGN.md`.
- [x] Created importable Jira Scrum backlog (12 epics + user stories) in `docs/jira/skillguide_ai_jira_backlog.csv`.
- [x] Jira Scrum project created (`https://pucit-team-hci-project.atlassian.net/jira/software/projects/SCRUM/summary`).
- [x] **Phase 2 Complete:** Created project proposal, problem statement, research objectives, interview & survey questionnaires, findings template (`docs/research/`), empathy maps & persona templates (`docs/personas/`), FR/NFR/MoSCoW (`docs/requirements/`), HTA & to-be task model (`docs/task-analysis/`), as-is/to-be journey maps (`docs/journeys/`), Mermaid user flows (`docs/user-flows/`), STNs (`docs/stn/`), low-fi wireframes (`docs/wireframes/`), and high-fi design spec & HCI rationale (`docs/prototype/`).
- [x] **Git Hygiene & Initial Push Complete:** Stripped `backend/.env` from local history, fixed `backend/.gitignore`, pushed `main` and `develop` to `https://github.com/talhaleet/skillguide-ai.git`.
- [x] **Phase 3 Complete:** Scaffolded independent `backend/` (FastAPI + SQLAlchemy 2.0 + `psycopg` + Alembic connected to Neon PostgreSQL) and `frontend/` (React + TypeScript + Vite + Tailwind + Router + Lucide + RHF + Zod + Axios + Recharts), implemented Module A Authentication & Profile Settings end-to-end, verified Neon DB migration, `pytest` (`3/3` passed), and frontend production build.

---

## 3. Pending Tasks

### Phase 2 Follow-Up (Human Research Execution)

- [ ] Conduct actual interviews/surveys with 8–10 real participants and populate `docs/research/04_USER_RESEARCH_FINDINGS.md` and `docs/personas/EMPATHY_MAPS_AND_PERSONAS.md`.

### Phase 3 — Foundation

- [ ] Scaffold independent React + TypeScript + Vite + Tailwind frontend.
- [ ] Scaffold independent FastAPI + SQLAlchemy + Alembic backend connected to Neon PostgreSQL.
- [ ] Implement Module A (Authentication, JWT, protected routes, profile, password reset).
- [ ] Implement shared UI layout, design system tokens, and Axios API client.

### Phase 4 — Core Application

- [ ] Implement TaskFlow workspace (dashboard, projects, tasks, team members, assignment, progress, notifications, settings).
- [ ] Implement Module B (Initial Skill Assessment quiz & scoring).
- [ ] Implement Module D (Behaviour Tracking with privacy notice).
- [ ] Implement Module F (Contextual Tutorial Engine).

### Phase 5 — Adaptive Intelligence

- [ ] Implement Module E (Dynamic Skill Estimation engine + `skill_history` + explainability).
- [ ] Implement Module C (Adaptive Onboarding Assistant side panel).
- [ ] Implement Module G (Optional AI Explanation Generator: Groq / Gemini / Ollama + deterministic fallback).

### Phase 6 — Analytics

- [ ] Implement Module H (User Analytics Dashboard + Admin Analytics Dashboard + Feedback).

### Phase 7 — Testing & HCI Evaluation

- [ ] Backend pytest suite, frontend component/integration tests, WCAG 2.2 AA accessibility checks.
- [ ] Usability evaluation plan, SUS calculation templates, and post-evaluation fixes.

### Phase 8 & 9 — Deployment & Final Documentation

- [ ] Deploy backend (Render — pending platform confirmation) and frontend (Vercel) with Neon PostgreSQL.
- [ ] Complete user manual, design rationale, evaluation report, final report, presentation outline, and demo script.

---

## 4. Known Issues & Risks

| Severity     | Issue                                                                                                                                                                                                                                    | Mitigation / Action Required                                                                                                                                                                          |
| :----------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CRITICAL** | `backend/.env` (containing real Neon PostgreSQL credentials, `SECRET_KEY`, `MAIL_PASSWORD`, `GROQ_API_KEY`) was committed in local commit `842a96b` because `backend/.gitignore` contained `.env/` (directory) instead of `.env` (file). | Remote `origin` is currently empty — **nothing has been pushed yet**. Do NOT push until local Git history is cleaned so `backend/.env` is never uploaded to GitHub.                                   |
| **Medium**   | `gh` CLI and `psql` CLI are not installed locally; Atlassian/Jira plugin is not connected.                                                                                                                                               | GitHub push works via standard `git`; DB migrations/queries will run via Python/Alembic/psycopg; Jira backlog is provided as an importable CSV until Jira credentials or plugin access are connected. |
| **Low**      | Local system clock shows `2026-11-29`.                                                                                                                                                                                                   | Noted for commit timestamps; does not block development.                                                                                                                                              |

---

## 5. Decisions

| Date       | Decision                                                                                                                         | Rationale                                                                               |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| 2026-11-29 | Use TypeScript for the React + Vite frontend                                                                                     | Stronger type safety for TaskFlow models, Zod schemas, and adaptive assistant state.    |
| 2026-11-29 | Use existing Neon PostgreSQL `DATABASE_URL` in `backend/.env`                                                                    | User explicitly requested using the Neon database already configured in `backend/.env`. |
| 2026-11-29 | Hold GitHub push until user approves history cleanup                                                                             | Prevents accidental secret exposure of `backend/.env` to GitHub.                        |
| 2026-11-29 | Use Groq as primary configured optional LLM provider (already in `.env`), with Gemini & Ollama adapters + deterministic fallback | Matches existing environment configuration while keeping core app 100% LLM-independent. |

---

## 6. Next Actions

1. Review Phase 1 plan and approve:
   - Cleaning local Git history to strip `backend/.env` (keeping the file intact locally) and pushing the clean initial commit to `origin/main` + creating `develop`.
   - Confirmation on backend hosting (Render), Jira setup preference, and any course-specific details (team members, instructor name).
2. Proceed to **Phase 2 (HCI Research & Design)** or begin **Phase 2 + Phase 3** as approved.

---

## 7. Deployment Status

| Component    | Target Platform               | Status                                                | URL |
| :----------- | :---------------------------- | :---------------------------------------------------- | :-- |
| Database     | Neon PostgreSQL               | Configured in local `backend/.env` (not yet migrated) | —   |
| Backend API  | Render (pending confirmation) | Not deployed                                          | —   |
| Frontend SPA | Vercel                        | Not deployed                                          | —   |
