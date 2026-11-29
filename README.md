<div align="center">

# SkillGuide AI — Adaptive Onboarding Assistant

**AI-Powered Onboarding Assistant That Learns User Skill Level**  
_HCI Semester Project (Reference: Project 23)_

[![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-1e3a8a?style=flat-square&logo=react&logoColor=white)](./frontend)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20%2B%20Python%203.12-0f172a?style=flat-square&logo=fastapi&logoColor=white)](./backend)
[![Neon PostgreSQL](https://img.shields.io/badge/Database-Neon%20PostgreSQL-065f46?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech)
[![WCAG 2.2 AA](https://img.shields.io/badge/Accessibility-WCAG%202.2%20AA-1d4ed8?style=flat-square)](#hci--ux-design-principles)
[![Status](https://img.shields.io/badge/Phase-7%20Testing%20%26%20Evaluation%20Complete-15803d?style=flat-square)](./PROJECT_STATUS.md)

[Overview](#-overview) · [Architecture](#-system-architecture) · [Core Modules](#-core-modules) · [Quick Start](#-quick-start) · [HCI Lifecycle](#-hci--ux-design-principles) · [Roadmap](#-development-roadmap) · [Project Status](./PROJECT_STATUS.md)

</div>

---

## Overview

**SkillGuide AI** is an adaptive onboarding system built around **TaskFlow**, a functional simulated SaaS project-management workspace. Instead of giving every user the same static product tour, SkillGuide AI estimates each user's skill level (**Beginner**, **Intermediate**, or **Expert**) through an initial assessment and continuously refines that estimate from real interaction behaviour.

### How Adaptive Onboarding Works

| Skill Level      | Initial Quiz Range | Onboarding Experience                                                                       |
| :--------------- | :----------------- | :------------------------------------------------------------------------------------------ |
| **Beginner**     | `0% – 39%`         | Step-by-step walkthroughs, plain-language explanations, visual pointers, small guided tasks |
| **Intermediate** | `40% – 74%`        | Concise guidance, keyboard shortcuts, workflow recommendations, lower-frequency prompts     |
| **Expert**       | `75% – 100%`       | Minimal interruptions, advanced power-user tips, optional on-demand help only               |

> **Deterministic Core, Optional AI:** Skill classification, thresholds, and progression are computed by a transparent, deterministic backend engine. External LLMs (Groq, Google Gemini, or local Ollama) are used only to enrich contextual explanations with strict Pydantic schema validation and automatic deterministic fallbacks.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React + TypeScript + Vite + Tailwind)"]
        TF["TaskFlow Workspace"]
        OA["Adaptive Onboarding Side Panel"]
        AS["Initial Assessment Quiz"]
        AN["User & Admin Analytics"]
    end

    subgraph Server["Backend (FastAPI + SQLAlchemy + Alembic)"]
        API["REST API Routers"]
        AUTH["JWT Auth & RBAC"]
        SE["Deterministic Skill Engine"]
        BT["Behaviour Tracking Service"]
        TE["Contextual Tutorial Engine"]
        AI["Modular AI Provider Layer\n(Groq / Gemini / Ollama + Fallback)"]
    end

    DB[("Neon PostgreSQL")]

    TF & OA & AS & AN <-->|"Axios + JWT (HTTPS/JSON)"| API
    API --> AUTH & SE & BT & TE
    TE --> AI
    AUTH & SE & BT & TE <--> DB
```

For full entity-relationship diagrams, API boundaries, and scoring formulas, see [docs/architecture/ARCHITECTURE_AND_DB_DESIGN.md](./docs/architecture/ARCHITECTURE_AND_DB_DESIGN.md).

---

## Core Modules

<details>
<summary><strong>Explore all 8 functional modules + TaskFlow environment</strong></summary>

1. **Module A — Authentication:** Registration, login, logout, bcrypt/Argon2 password hashing, JWT access/refresh tokens, protected routes, profile management, and password reset flow.
2. **Module B — Initial Skill Assessment:** Short, deterministic quiz covering navigation, workspaces, project creation, task management, assignment, and progress tracking, with a transparent score breakdown.
3. **Module C — Adaptive Onboarding Assistant:** Contextual side panel inside TaskFlow that adapts guidance to the current route and skill level, with Skip, Dismiss, Show Again, and manual Help controls.
4. **Module D — Behaviour Tracking:** Privacy-conscious event tracking (page visits, feature usage, task completion time, errors, repeated attempts, help requests, tutorial interactions) with clear user disclosure.
5. **Module E — Dynamic Skill Estimation:** Configurable weighted scoring model (Assessment 35%, Task Completion 25%, Error Rate 15%, Task Time 15%, Help Requests 10%) with minimum sample thresholds and full `skill_history` auditing.
6. **Module F — Contextual Tutorial Engine:** Reusable tutorials with steps, completion conditions, tooltips, walkthroughs, checklists, and non-blocking controls.
7. **Module G — AI Explanation Generator:** Structured-context, JSON-validated explanations via Groq, Gemini, or Ollama with predefined fallbacks when offline.
8. **Module H — Analytics Dashboards:** User learning progress dashboard and Admin cohort analytics dashboard powered by real database metrics.
9. **TaskFlow Environment:** Working workspace dashboard, projects, tasks, team members, task assignment, progress tracking, notifications, and settings.

</details>

---

## Repository Structure

```text
skillguide-ai/
├── frontend/          # Independent React + TypeScript + Vite + Tailwind app
├── backend/           # Independent FastAPI + SQLAlchemy + Alembic app
├── docs/              # Full HCI research, design, architecture, evaluation & Jira artefacts
│   ├── architecture/  # System architecture & PostgreSQL schema design
│   ├── jira/          # Importable Jira Scrum backlog CSV & setup guide
│   ├── research/      # Questionnaires, research instruments & findings templates
│   ├── requirements/  # Functional, non-functional & MoSCoW specs
│   └── evaluation/    # Usability test plan, SUS templates & results
├── deployment/        # Separate Vercel (frontend) & Render (backend) configs
├── PROJECT_STATUS.md  # Live phase, task, risk, and decision tracker
└── README.md
```

---

## Quick Start

<details>
<summary><strong>Prerequisites & Local Setup (available once Phase 3 scaffolding completes)</strong></summary>

### Prerequisites

- **Python 3.12+** (`uv` or `pip`)
- **Node.js 20+** & **npm 10+**
- **Neon PostgreSQL** connection string (configured in `backend/.env`)

### 1. Backend Setup

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # Fill in Neon DATABASE_URL and SECRET_KEY
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

API docs will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The application will run at `http://localhost:5173`.

</details>

---

## HCI & UX Design Principles

SkillGuide AI follows Nielsen's 10 Usability Heuristics and **WCAG 2.2 AA** guidelines, with a clean, light-first SaaS aesthetic inspired by **Linear, Notion, and Stripe**:

- High-contrast typography, restrained navy/blue accents, and clear visual hierarchy.
- Full user control over onboarding (Skip, Dismiss, Show Again, Manual Help).
- Transparent privacy notice for interaction tracking and explainable skill-level transitions.
- Evidence-based HCI lifecycle: real user research (8–10 participants) and usability evaluation (10–15 participants, including SUS) with zero fabricated data.

---

## Development Roadmap

| Phase       | Focus                                                                     | Status      |
| :---------- | :------------------------------------------------------------------------ | :---------- |
| **Phase 1** | Inspection, Architecture, DB Design, Roadmap & Jira Backlog               | In Progress |
| **Phase 2** | HCI Research Instruments, Task Analysis, User Flows, STNs & Wireframes    | Pending     |
| **Phase 3** | Frontend & Backend Scaffolding, Neon PostgreSQL + Alembic, Authentication | Pending     |
| **Phase 4** | TaskFlow App, Assessment Engine, Behaviour Tracking & Tutorials           | Pending     |
| **Phase 5** | Dynamic Skill Engine, Contextual Side Panel & Optional AI Explanations    | Pending     |
| **Phase 6** | User & Admin Analytics Dashboards + Feedback Collection                   | Pending     |
| **Phase 7** | Automated Testing, Accessibility Audit & Usability Evaluation             | Pending     |
| **Phase 8** | Production Deployment (Vercel + Render + Neon PostgreSQL)                 | Pending     |
| **Phase 9** | Final Report, User Manual, Presentation & Demo Script                     | Pending     |

---

## Documentation & Tracking

- **Live Progress Tracker:** [PROJECT_STATUS.md](./PROJECT_STATUS.md)
- **Architecture & Database Design:** [docs/architecture/ARCHITECTURE_AND_DB_DESIGN.md](./docs/architecture/ARCHITECTURE_AND_DB_DESIGN.md)
- **Jira Scrum Backlog (CSV Import):** [docs/jira/skillguide_ai_jira_backlog.csv](./docs/jira/skillguide_ai_jira_backlog.csv)
