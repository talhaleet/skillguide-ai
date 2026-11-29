# Final HCI Project Report — SkillGuide AI

**Project Title:** AI-Powered Onboarding Assistant That Learns User Skill Level  
**Product Name:** SkillGuide AI — Adaptive Onboarding Assistant for TaskFlow  
**Course:** Human Computer Interaction (HCI) — Project Reference #23  
**Repository:** `https://github.com/talhaleet/skillguide-ai.git`  
**Jira Workspace:** [PUCIT HCI Scrum Project](https://pucit-team-hci-project.atlassian.net/jira/software/projects/SCRUM/summary)

---

## 1. Abstract

Static software onboarding treats novice and expert users identically, creating cognitive overload for beginners and workflow friction for experienced users. **SkillGuide AI** addresses this usability mismatch by embedding an adaptive onboarding assistant inside **TaskFlow**, a functional SaaS project-management workspace. Using a deterministic 6-category initial assessment and a transparent, weighted behavioural skill estimation engine, SkillGuide AI classifies users into **Beginner**, **Intermediate**, and **Expert** tiers and dynamically adapts contextual walkthroughs, side-panel density, and optional LLM-enriched explanations while maintaining full user control and WCAG 2.2 AA accessibility.

---

## 2. Problem Statement & Objectives

See [01_PROJECT_PROPOSAL.md](./research/01_PROJECT_PROPOSAL.md). Core objectives:
1. Classify initial user proficiency transparently across 3 tiers.
2. Track privacy-safe user interactions inside a realistic SaaS workspace (`TaskFlow`).
3. Refine skill estimates deterministically using configurable weights, minimum sample guardrails, and hysteresis.
4. Adapt contextual tutorials and on-demand explanations without trapping or blocking users.
5. Measure real usability impact with 10–15 participants using task metrics and SUS.

---

## 3. HCI Research, Requirements & Design Lifecycle

All HCI artefacts were prepared prior to implementation without fabricated participant data:
- **Research Instruments:** [Interview Questionnaire](./research/02_INTERVIEW_QUESTIONNAIRE.md), [Survey Questionnaire](./research/03_SURVEY_QUESTIONNAIRE.md), and [Findings Template](./research/04_USER_RESEARCH_FINDINGS.md) *(populate after 8–10 real user sessions)*.
- **Personas & Empathy Maps:** [EMPATHY_MAPS_AND_PERSONAS.md](./personas/EMPATHY_MAPS_AND_PERSONAS.md).
- **Requirements & Prioritisation:** [REQUIREMENTS_AND_MOSCOW.md](./requirements/REQUIREMENTS_AND_MOSCOW.md) (12 FRs, 7 NFRs, MoSCoW).
- **Task & Interaction Models:** [HTA & To-Be Task Model](./task-analysis/HIERARCHICAL_TASK_ANALYSIS.md), [As-Is & To-Be Journey Maps](./journeys/USER_JOURNEY_MAPS.md), [Mermaid User Flows](./user-flows/USER_FLOW_DIAGRAMS.md), and [State Transition Networks](./stn/STATE_TRANSITION_NETWORKS.md).
- **UI/UX Design & Rationale:** [Low-Fi Wireframes](./wireframes/LOW_FI_WIREFRAMES.md) and [High-Fi Design Spec & Nielsen's 10 Heuristics Rationale](./prototype/HIGH_FI_DESIGN_SPEC_AND_RATIONALE.md).

---

## 4. Technical Architecture & Implementation

Full architectural details are documented in [ARCHITECTURE_AND_DB_DESIGN.md](./architecture/ARCHITECTURE_AND_DB_DESIGN.md).

- **Independent Frontend (`frontend/`):** React 19, TypeScript (strict), Vite 6, Tailwind CSS v4, React Router, Lucide React, React Hook Form, Zod, Axios, Recharts. Includes a public interactive website (Home, Features, How It Works, About, DB-backed Contact Us), Authentication flows, Assessment quiz, full TaskFlow workspace, Contextual Side Panel, and Analytics/SUS dashboards.
- **Independent Backend (`backend/`):** Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, `psycopg`, Alembic (4 versioned migrations applied live on **Neon PostgreSQL 18.7**), JWT authentication, and bcrypt password hashing.
- **Deterministic Skill Engine (`skill_engine.py`):** Weighted model (`35%` Assessment, `25%` Completion, `15%` Low Errors, `15%` Efficiency, `10%` Independence), minimum `5` interaction sample guardrail, `3`-point boundary hysteresis, and full `skill_history` explainability.
- **Optional Modular AI Layer (`app/ai/providers.py`):** Supports Groq (verified live), Google Gemini, and Ollama with strict Pydantic JSON validation and automatic `DeterministicFallbackProvider` so the core system never depends on external LLMs.

---

## 5. Testing, Accessibility & Usability Evaluation

- **Automated Verification:** **11/11** backend & end-to-end tests pass (`pytest -v`), and frontend strict TypeScript + Vite build passes with 0 errors. Full details in [TEST_AND_ACCESSIBILITY_REPORT.md](./testing/TEST_AND_ACCESSIBILITY_REPORT.md).
- **WCAG 2.2 AA Compliance:** Verified colour contrast ratios (`>= 4.5:1`), keyboard accessibility, `:focus-visible` rings, semantic landmarks, inline error alerts, and `aria-live` status updates.
- **Usability Evaluation:** Protocol for 10–15 participants in [01_USABILITY_TEST_PLAN.md](./evaluation/01_USABILITY_TEST_PLAN.md); real participant metrics and post-testing fixes to be recorded in [02_USABILITY_EVALUATION_RESULTS.md](./evaluation/02_USABILITY_EVALUATION_RESULTS.md) *(no fabricated data)*.

---

## 6. Conclusion & Future Work

SkillGuide AI demonstrates how transparent, deterministic adaptive intelligence paired with restrained, human-centered UI design can personalize software onboarding without sacrificing user control or privacy. Future enhancements include longitudinal multi-session retention studies, keyboard shortcut overlays for Expert users, and CSV export of anonymized Admin cohort metrics.
