# SkillGuide AI — User Manual

Welcome to **SkillGuide AI**, the adaptive onboarding assistant embedded inside **TaskFlow**. This manual explains every feature and how to control your learning experience.

---

## 1. Getting Started

1. Visit the home page (`/`) and click **Sign up** in the top navigation bar.
2. Enter your full name, email address, optional role, and password (minimum 8 characters).
3. Review the **Interaction Tracking Consent** checkbox:
   - SkillGuide AI tracks structural events (page visits, task duration, errors, help requests, tutorial progress) to adapt guidance.
   - Passwords and private text fields are **never** tracked. You can toggle consent anytime in **Settings**.
4. After registration, you are taken to the **Initial Skill Assessment** (`/assessment`).

---

## 2. Initial Skill Assessment (`/assessment`)

- Answer 6 short questions covering Navigation, Workspaces, Projects, Tasks, Assignment, and Progress Tracking.
- Click **Submit Assessment** to receive your initial classification:
  - **Beginner (`0–39%`):** Expanded step-by-step walkthroughs and plain-language guidance.
  - **Intermediate (`40–74%`):** Concise workflow checklists and shortcuts.
  - **Expert (`75–100%`):** Minimized side panel; on-demand help only.
- Review your **Question-by-Question Review** to see why your level was assigned, or retake the assessment anytime.

---

## 3. Using TaskFlow

### Dashboard (`/dashboard`)
- View active project counts, completed tasks, current skill level, and **Explainable Skill Signals** (`Assessment 35%`, `Completion 25%`, `Low Errors 15%`, `Efficiency 15%`, `Independence 10%`).
- Click **Recalculate** to refresh your live skill score anytime.

### Projects (`/projects`)
- Click **New Project**, enter a Name, a short 2–12 letter Key (e.g., `HCI`), and Description.
- Change project status inline (`Active`, `Completed`, `Archived`), monitor live completion progress bars, or click **View tasks →** to filter tasks for that project.

### Team Members (`/team`)
- Select a project, enter a collaborator's Name, Email, and Role (`Owner`, `Member`, `Viewer`), and click **Add**.
- Added members immediately appear in Task assignee dropdowns.

### Tasks (`/tasks`)
- Click **New Task** to add a task with Priority (`Low`, `Medium`, `High`) and optional Assignee.
- Use inline dropdowns to change **Assignee** or move **Status** (`Todo → In Progress → Review → Done`).
- Marking a task **Done** automatically updates its project's progress bar and logs a notification.

### Notifications (`/notifications`) & Settings (`/settings`)
- Review project, task, and skill-level transition alerts in **Notifications**.
- Update your profile, assistant default visibility, notifications, and tracking consent in **Settings**.

---

## 4. Controlling the Adaptive Onboarding Assistant

On any TaskFlow page, the **SkillGuide Assistant** side panel provides:
- **Prev / Next / Complete:** Step through contextual guides tailored to your current page and skill level.
- **Skip guide / Dismiss (`X`):** Never blocks your work; click **Show Guide** in the top bar or **Show again** to reopen.
- **Explain Page / Ask about this page:** Request an instant tailored explanation (powered by AI when enabled, with built-in deterministic fallback when offline).

---

## 5. Analytics & SUS Feedback (`/analytics`)

- **My Progress:** View your Skill Progression chart, Most-Used Features chart, and Learning Milestones.
- **Feedback & SUS:** Rate your experience, leave open-ended feedback, and optionally complete the 10-statement **System Usability Scale (SUS)** survey.
- **Admin Cohort:** Administrators view cohort-wide user distribution, tutorial completion rate, average time to first success, error hotspots, and mean SUS score.
