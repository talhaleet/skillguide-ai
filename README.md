# SkillGuide AI — Adaptive Onboarding Assistant for TaskFlow

**Course:** Human Computer Interaction (HCI) — Final-Year BSSE Project (Reference #23)  
**Jira Scrum Project:** [PUCIT HCI Scrum Board](https://pucit-team-hci-project.atlassian.net/jira/software/projects/SCRUM/summary)  
**Live Backend API:** https://skillguide-ai-kafa5.faable.link ([Health Check](https://skillguide-ai-kafa5.faable.link/health) · [Swagger Docs](https://skillguide-ai-kafa5.faable.link/docs))  
**Complete HCI Documentation (Word):** [SkillGuide_AI_Complete_HCI_Documentation.docx](./SkillGuide_AI_Complete_HCI_Documentation.docx)

---

## Project Overview

**SkillGuide AI** is an adaptive onboarding assistant embedded inside **TaskFlow**, a functional SaaS project-management workspace. It classifies users into **Beginner (0–39%)**, **Intermediate (40–74%)**, or **Expert (75–100%)** through a 6-question initial assessment and continuously refines that estimate from privacy-safe interaction behaviour using a deterministic weighted engine (`35%` Assessment, `25%` Completion, `15%` Low Errors, `15%` Efficiency, `10%` Independence) with a 5-sample guardrail and 3-point hysteresis.

---

## Repository Structure

```text
skillguide-ai/
├── backend/                                      # Independent FastAPI + SQLAlchemy + Alembic + Neon PostgreSQL API
├── frontend/                                     # Independent React 19 + TypeScript + Vite + Tailwind CSS v4 SPA
├── SkillGuide_AI_Complete_HCI_Documentation.docx # Complete B&W HCI Documentation (Research, Requirements, Sitemap, Flows, STNs, Wireframes, Architecture, Testing, Evaluation & User Manual)
├── README.md
└── .gitignore
```

---

## Quick Start

### 1. Backend (`backend/`)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # Configure Neon DATABASE_URL and SECRET_KEY
alembic upgrade head
fastapi dev app/main.py
```

- API Health: `http://127.0.0.1:8000/health`
- Swagger UI: `http://127.0.0.1:8000/docs`
- Run Tests: `pytest -v` (`11/11` passing)

### 2. Frontend (`frontend/`)

```powershell
cd frontend
npm install
npm run dev
```

- Local App: `http://localhost:5173`
- Production Build: `npm run build`
