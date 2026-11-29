# HCI Semester Presentation Outline — SkillGuide AI

**Target Duration:** 10–12 minutes + Q&A (12 Slides)

1. **Title Slide** — *SkillGuide AI: Adaptive Onboarding Assistant for TaskFlow* (HCI Project #23, team names, instructor, date).
2. **The Problem** — Why one-size-fits-all static product tours overwhelm Beginners and frustrate Experts.
3. **Our Solution** — Embedding an adaptive, user-controlled contextual assistant inside a real working SaaS workspace (**TaskFlow**).
4. **HCI Research & User Needs** — Formative research protocol (8–10 users), 3 target skill tiers, and privacy/trust findings.
5. **Task Analysis, User Flows & STNs** — Show HTA, As-Is vs. To-Be Journeys, and the hysteresis State Transition Network.
6. **UX Design & WCAG 2.2 AA** — Linear/Notion/Stripe-inspired light-first palette, contrast ratios, and Nielsen's 10 Heuristics mapping.
7. **System Architecture** — Independent React + TypeScript SPA, FastAPI + SQLAlchemy + Alembic REST API, and Neon PostgreSQL (18 tables).
8. **Deterministic Dynamic Skill Engine** — Show the 5-signal weighted formula (`35/25/15/15/10`), 5-sample guardrail, 3-point hysteresis, and explainable `skill_history`.
9. **Modular AI Layer + Fallback** — Structured JSON prompts, Pydantic validation, Groq/Gemini/Ollama support, and 100% offline deterministic fallback.
10. **Live Product Demo** — Walk through Assessment → TaskFlow CRUD → Dynamic Upgrade → Ask SkillGuide → Recharts Analytics & SUS.
11. **Testing & Usability Evaluation** — 11/11 automated backend/E2E tests, WCAG 2.2 AA verification, and 10–15 participant usability evaluation results (SUS & fixes).
12. **Conclusion, Lessons Learned & Q&A** — Key HCI takeaways, Jira/Git engineering workflow, and future directions.
