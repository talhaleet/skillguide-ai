# Changelog

All notable changes to **SkillGuide AI** are documented here.

## [0.1.0] — 2026-11-29

### Added
- **Phase 1 — Planning:** Architecture & 18-table Neon PostgreSQL design, interactive `README.md`, `PROJECT_STATUS.md`, root/backend `.gitignore`, `.env.example`, and importable Jira Scrum backlog CSV.
- **Phase 2 — HCI Research & Design:** Proposal, interview & survey questionnaires, zero-fabrication findings & persona templates, FR/NFR/MoSCoW specs, HTA, As-Is/To-Be journeys, Mermaid user flows, 4 STNs, low-fi wireframes, and WCAG 2.2 AA design rationale.
- **Phase 3 — Foundation:** Independent FastAPI + SQLAlchemy 2.0 + Alembic backend (`0001_auth_foundation` on Neon PostgreSQL) and React 19 + TypeScript + Vite + Tailwind CSS v4 frontend with full Module A JWT authentication & profile settings.
- **Phase 4 — Core Application & Public Site:** Alembic `0002_core_app_tables`, full TaskFlow workspace (Dashboard, Projects, Tasks, Team, Notifications), Module B Initial Skill Assessment, Module D Behaviour Tracking, Module F Contextual Tutorial Engine, and public interactive site (Navbar, Footer, Home, Features, How It Works, About, DB-backed Contact Us).
- **Phase 5 — Adaptive Intelligence:** Alembic `0003_adaptive_intelligence`, Module E Deterministic Weighted Skill Engine (5-sample guardrail + 3-point hysteresis + explainable `skill_history`), Module G Modular AI Explanation Generator (Groq, Gemini, Ollama + deterministic fallback), and upgraded contextual assistant UI.
- **Phase 6 — Analytics & Feedback:** Alembic `0004_feedback_table`, Module H User & Admin Analytics Dashboards (Recharts, real Neon DB aggregates, strict admin RBAC), and 10-question Brooke SUS survey & feedback form.
- **Phase 7 — Testing & Evaluation:** Full end-to-end onboarding test (`11/11` pytest passing), WCAG 2.2 AA audit report, 10–15 participant usability test plan, and zero-fabrication evaluation results template.
- **Phase 8 & 9 — Deployment & Final Docs:** Separate Vercel (`frontend/vercel.json`) and Render (`deployment/render.yaml`) configs, deployment guide, User Manual, Final Project Report, Presentation Outline, Demo Video Script, `CONTRIBUTING.md`, and MIT `LICENSE`.
