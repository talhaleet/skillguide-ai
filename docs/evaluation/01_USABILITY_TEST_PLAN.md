# Usability Evaluation Test Plan

**Product:** SkillGuide AI — Adaptive Onboarding Assistant for TaskFlow  
**Target Sample:** **10–15 representative participants** across three skill tiers (4–5 Beginners, 4–5 Intermediates, 3–5 Experts)  
**Session Duration:** 20–25 minutes per participant (moderated think-aloud + post-test SUS survey)

---

## 1. Evaluation Objectives

1. Measure effectiveness, efficiency, and user satisfaction of adaptive onboarding inside TaskFlow.
2. Compare task success rate, time to first success, error counts, and help requests across Beginner, Intermediate, and Expert cohorts.
3. Verify that users feel in control of the onboarding assistant (Skip, Dismiss, Show Again, Ask Help) and understand why their skill level is assigned or updated.
4. Identify concrete usability defects and document post-testing fixes.

---

## 2. Representative Evaluation Tasks

Each participant starts by registering an account and completing the 6-question Initial Skill Assessment, then performs the following 6 realistic tasks in order:

| Task ID | Scenario Prompt | Success Criterion |
| :--- | :--- | :--- |
| **T1 — Create a Project** | *"Create a new project called 'Campus App' with key 'CMP' and a short description."* | Project appears in Projects list with `0%` progress. |
| **T2 — Add Teammate & Create a Task** | *"Add a collaborator to 'Campus App' on the Team page, then create a high-priority task named 'Draft Home Screen'."* | Member added and task visible under 'Campus App'. |
| **T3 — Assign & Complete Task** | *"Assign 'Draft Home Screen' to your teammate and move its status from Todo to Done."* | Assignee updates, status becomes `done`, project progress updates to `100%`. |
| **T4 — Find a Feature** | *"Find where to disable or review interaction tracking consent and check your skill signals."* | Participant locates Settings privacy toggle and Dashboard/Analytics signals without moderator intervention. |
| **T5 — Complete a Guided Tutorial** | *"Step through the contextual SkillGuide tutorial on Projects or Tasks, or request a contextual explanation via 'Explain Page'."* | Tutorial marked completed (or skipped intentionally) and explanation read. |
| **T6 — Recover from an Error** | *"Try submitting the Create Project form with an empty name/key, read the validation feedback, and correct it."* | Participant understands inline error message and submits successfully on retry. |

---

## 3. Quantitative & Qualitative Metrics

| Metric | Definition / Calculation |
| :--- | :--- |
| **Task Success Rate (%)** | `(Completed Tasks / Total Attempted Tasks) × 100` |
| **Time to First Success (s)** | Seconds from registration to first completed TaskFlow task (`task_complete`) |
| **Task Completion Time (s)** | Mean and median seconds per task (`T1–T6`) |
| **Error Count** | Validation errors, wrong-page detours, or repeated failed clicks per task |
| **Help Requests** | Number of times participant clicked `Explain Page`, asked SkillGuide, or requested moderator help |
| **System Usability Scale (SUS)** | Standard 10-item Brooke (1996) score (`0–100`), computed automatically in `/analytics` -> **Feedback & SUS** |
| **User Satisfaction (1–5)** | Overall post-session rating + open-ended qualitative feedback |

---

## 4. Ethics & Session Protocol

1. Obtain informed consent before starting; assign anonymized ID (`U01`–`U15`).
2. Remind participants: *"We are testing the interface, not you."*
3. Avoid giving hints unless a participant is blocked for > 90 seconds (record as assisted failure).
4. Have participant submit the built-in **Feedback & SUS** form on `/analytics` at the end of the session so real scores persist in Neon PostgreSQL.
