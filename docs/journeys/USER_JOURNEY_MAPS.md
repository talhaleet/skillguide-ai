# User Journey Maps (As-Is vs. To-Be)

## 1. As-Is User Journey Map (Typical Static SaaS Onboarding)

| Stage | User Actions | Thoughts & Emotions | Pain Points |
| :--- | :--- | :--- | :--- |
| **1. Sign Up** | Creates account, lands on empty dashboard. | *"Where do I start?"* (Uncertain) | No understanding of user's prior tool familiarity. |
| **2. Mandatory Tour** | Clicks "Next" 8 times through blocking popups (or closes immediately). | **Beginner:** Overwhelmed by jargon. **Expert:** Annoyed by friction. | One-size-fits-all tour fails both novices and power users. |
| **3. First Project & Task** | Tries creating a project and assigning a task; encounters validation or workflow confusion. | *"Did I do this right? How do I assign someone?"* (Frustrated) | Static tooltips disappear after dismissal; no contextual error recovery. |
| **4. Ongoing Use** | Either abandons advanced features or repeatedly searches external docs. | *"I wish it just showed me what I need right here."* (Fatigued) | System never learns from user mastery or struggle. |

---

## 2. To-Be User Journey Map (SkillGuide AI + TaskFlow)

| Stage | Beginner Journey | Intermediate Journey | Expert Journey | System Behaviour |
| :--- | :--- | :--- | :--- | :--- |
| **1. Register & Consent** | Reads clear privacy summary; registers cleanly. | Registers quickly; accepts tracking. | Registers quickly; notes tracking toggle in Settings. | Creates user + `user_profile`; records consent. |
| **2. Initial Assessment** | Takes 6-question quiz -> `Beginner (0–39%)`. Reads plain-language explanation. | Takes quiz -> `Intermediate (40–74%)`. Reviews missed workflow concepts. | Takes quiz -> `Expert (75–100%)`. Sees immediate confirmation. | Deterministic scoring creates `skill_profile` + initial `skill_history`. |
| **3. Workspace Entry** | Side panel opens with "Create Your First Project" 3-step checklist. | Side panel shows concise quick-start tips & shortcuts. | Side panel stays collapsed with subtle "Help" trigger in top bar. | Route-aware assistant queries `/api/v1/tutorials/contextual`. |
| **4. Executing Tasks** | Guided step-by-step through Project -> Task -> Assign -> Status; error hints appear if stuck. | Uses concise hints; skips known steps freely; discovers progress bar. | Works uninterrupted; clicks "Ask Help" only for TaskFlow-specific settings. | Behaviour service logs safe interaction events (durations, completions, errors). |
| **5. Adaptive Skill Update** | After >= 5 smooth tasks, receives transparent notification: *"Upgraded to Intermediate — high completion & low errors."* | Continues smoothly -> upgrades to `Expert` with signal breakdown. | Stays `Expert` (or receives targeted help if encountering repeated errors). | Dynamic Skill Engine recalculates weighted score & appends `skill_history`. |
| **6. Reflection & Analytics** | Checks Analytics dashboard to see completed tutorials and skill progression. | Reviews feature usage & remaining workflow tips. | Reviews workspace analytics or Admin cohort dashboard (if admin). | Real PostgreSQL aggregates rendered via Recharts. |
