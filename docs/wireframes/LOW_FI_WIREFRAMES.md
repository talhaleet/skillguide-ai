# Low-Fidelity Wireframes

These structural wireframes define layout hierarchy, navigation, and the contextual onboarding side panel before high-fidelity visual styling.

---

## Screen 1 — Authentication (Login / Register / Reset Password)

```text
+-------------------------------------------------------------------+
|  [SkillGuide AI Logo]                                             |
|                                                                   |
|                    +---------------------------+                  |
|                    |  Sign in to TaskFlow      |                  |
|                    |  [ Email               ]  |                  |
|                    |  [ Password            ]  |                  |
|                    |  [     Sign In         ]  |                  |
|                    |  Forgot password?         |                  |
|                    |  New here? Create account |                  |
|                    +---------------------------+                  |
|         Privacy note: Interaction tracking is disclosed           |
+-------------------------------------------------------------------+
```

---

## Screen 2 — Initial Skill Assessment & Result Review

```text
+-------------------------------------------------------------------+
|  SkillGuide AI  |  Initial Skill Check      Progress: [===---] 3/6|
+-------------------------------------------------------------------+
|                                                                   |
|  Category: Task Assignment                                        |
|  Q3: When breaking down a project milestone, what is the main     |
|      purpose of assigning a single owner to a task?               |
|                                                                   |
|  ( ) Option A                                                     |
|  (o) Option B                                                     |
|  ( ) Option C                                                     |
|  ( ) Option D                                                     |
|                                                                   |
|  [ Back ]                                            [ Next -> ]  |
+-------------------------------------------------------------------+
```

**Post-Submission Result Review:**
```text
+-------------------------------------------------------------------+
|  Your Initial Level: [ INTERMEDIATE ] (66%)                       |
|  Why: Strong grasp of projects & tasks; room to grow in tracking. |
|  [ Question-by-Question Review Accordion ]                        |
|                                      [ Continue to TaskFlow -> ]  |
+-------------------------------------------------------------------+
```

---

## Screen 3 — TaskFlow Workspace + Contextual Adaptive Side Panel

```text
+---------------+-----------------------------------+---------------+
| TaskFlow      | Projects / Website Redesign       | SkillGuide AI |
|               | [+ New Task] [Filter] [Show Help] | [Beginner] [x]|
| - Dashboard   +-----------------------------------+---------------+
| - Projects    | Progress: [========----] 65%      | Guide: Tasks  |
| - Tasks       |                                   |               |
| - Team        | Status | Task       | Assignee    | Step 2 of 3:  |
| - Analytics   | -------+------------+------------ | Assign a task |
| - Notifs (2)  | Todo   | Draft copy | [Assign v]  | to a teammate |
| - Settings    | Doing  | Build nav  | Sara K.     | so everyone   |
|               | Done   | Setup repo | Ali R.      | sees owners.  |
| [Profile]     |                                   |               |
| [Skill: Beg.] |                                   | [Prev] [Next] |
|               |                                   | [Skip] [Help] |
+---------------+-----------------------------------+---------------+
```
- **Beginner:** Right side panel starts **expanded** with step-by-step checklists and plain-language explanations.
- **Intermediate:** Right side panel starts **compact** with concise tips and keyboard shortcuts.
- **Expert:** Right side panel starts **collapsed** to maximize workspace area; accessible anytime via `[Show Help]` in the header.

---

## Screen 4 — User & Admin Analytics Dashboards

```text
+---------------+---------------------------------------------------+
| TaskFlow      | Learning & Skill Analytics        [User] [Admin]  |
| Sidebar       +---------------------------------------------------+
|               | Current Level: Intermediate (62/100)              |
|               | Signals: Quiz 35% | Tasks 25% | Errors 15% | ...  |
|               |                                                   |
|               | +-----------------------+ +---------------------+ |
|               | | Skill Progression     | | Tutorials Completed | |
|               | | (Line Chart - Real DB)| | 4 / 6 Completed     | |
|               | +-----------------------+ +---------------------+ |
|               | | Skill History Log (with Change Explanations)  | |
|               | +-----------------------------------------------+ |
+---------------+---------------------------------------------------+
```
