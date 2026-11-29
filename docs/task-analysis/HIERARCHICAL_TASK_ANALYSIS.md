# Hierarchical Task Analysis (HTA) & To-Be Task Model

## 1. Hierarchical Task Analysis — Onboarding & Learning TaskFlow

### Top-Level Goal (`0`): Successfully onboard into TaskFlow and manage a project using adaptive guidance

```mermaid
flowchart TD
    G0["0. Onboard & Manage Work in TaskFlow"]
    T1["1. Authenticate & Configure Privacy"]
    T2["2. Complete Initial Skill Assessment"]
    T3["3. Execute Core TaskFlow Workflows"]
    T4["4. Interact with Adaptive Onboarding Assistant"]
    T5["5. Review Skill Progression & Analytics"]

    G0 --> T1 & T2 & T3 & T4 & T5

    T1 --> T1_1["1.1 Register or Log In"]
    T1 --> T1_2["1.2 Review Interaction Tracking Notice"]

    T2 --> T2_1["2.1 Answer 6-Category Quiz"]
    T2 --> T2_2["2.2 Review Initial Skill Classification"]

    T3 --> T3_1["3.1 Create Project"]
    T3 --> T3_2["3.2 Add Team Members"]
    T3 --> T3_3["3.3 Create & Assign Tasks"]
    T3 --> T3_4["3.4 Update Task Status & Track Progress"]
    T3 --> T3_5["3.5 Check Notifications & Settings"]

    T4 --> T4_1["4.1 Read Context-Aware Guidance"]
    T4 --> T4_2["4.2 Follow or Skip Tutorial Steps"]
    T4 --> T4_3["4.3 Request Manual AI/Fallback Help"]
    T4 --> T4_4["4.4 Dismiss or Re-open Assistant"]

    T5 --> T5_1["5.1 Inspect Composite Skill Signals"]
    T5 --> T5_2["5.2 View Skill Change Explanations"]
    T5 --> T5_3["5.3 Submit Usability Feedback"]
```

### Plans (Execution Rules)
- **Plan 0:** Do `1`, then `2` (first-time users only), then perform `3` concurrently with `4` as needed, and visit `5` anytime to inspect progress.
- **Plan 2:** Answer all assessment questions (`2.1`), submit, then inspect score breakdown and level rationale (`2.2`).
- **Plan 3:** Create a project (`3.1`) before creating tasks (`3.3`); add team members (`3.2`) before assigning tasks; update statuses (`3.4`) as work progresses.
- **Plan 4:** If `Beginner`, side panel opens expanded with step-by-step walkthrough (`4.1 -> 4.2`). If `Intermediate`, show concise tips/shortcuts. If `Expert`, remain collapsed until user invokes `4.3` or `4.4`.

---

## 2. To-Be Task Model (Adaptive vs. Static)

| Core Task | As-Is (Static Onboarding) | To-Be (SkillGuide AI Adaptive Model) |
| :--- | :--- | :--- |
| **First Login** | Forced 8-step generic modal tour for everyone. | Short deterministic quiz -> instant classification (`Beginner`/`Intermediate`/`Expert`) with rationale. |
| **Create Project** | Blank form or generic tooltip regardless of experience. | **Beginner:** Step-by-step checklist + field hints. **Intermediate:** 1-line tip + shortcut. **Expert:** Clean workspace, zero popups. |
| **Create & Assign Task** | Users must discover member list and status dropdown via trial and error. | Context panel tracks current route (`/projects/:id`), detects repeated errors or hesitation, and offers targeted recovery hint. |
| **Skill Growth** | Guidance never changes even after mastery. | After >= 5 tracked interactions, deterministic engine recalculates composite score, updates tier smoothly, and explains why. |
