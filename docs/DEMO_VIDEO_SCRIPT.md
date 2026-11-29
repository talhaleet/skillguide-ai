# 5-Minute Demo Video Script — SkillGuide AI

**Format:** Screen recording (`1080p`) with calm narration. Ensure backend (`http://127.0.0.1:8000/health`) and frontend (`http://localhost:5173`) are running cleanly before recording.

---

- **[0:00 – 0:40] Public Site & Adaptive Preview (`/`)**
  - Show the clean light-first landing page, Navbar (Login / Sign Up), and Footer.
  - Click the **Beginner / Intermediate / Expert** tabs in *"Preview How Guidance Adapts"* to demonstrate the core HCI thesis immediately.
  - Briefly show `/how-it-works` (scoring weights table) and `/contact` (working DB-backed form).

- **[0:40 – 1:30] Registration, Privacy Disclosure & Initial Assessment (`/register` → `/assessment`)**
  - Click **Sign up**, point out the explicit **Interaction Tracking Consent** checkbox, and create a fresh account.
  - Complete the 6-question **Initial Skill Assessment** (intentionally answer a couple incorrectly to demonstrate the **Beginner** tier).
  - Show the transparent **Result Review** screen with score %, tier explanation, and question-by-question breakdown.

- **[1:30 – 2:45] TaskFlow Workspace & Beginner Walkthrough (`/dashboard` → `/projects` → `/team` → `/tasks`)**
  - Enter **Dashboard**; highlight the expanded **SkillGuide Assistant** side panel tailored for Beginners.
  - Navigate to **Projects**: step through the contextual walkthrough (**Next / Complete**), create a project (`HCI Prototype`, key `HCI`), and point out `0%` progress.
  - Navigate to **Team**: add a collaborator.
  - Navigate to **Tasks**: create a task, assign it to the collaborator, and change status inline from `Todo` → `Done`. Return to **Projects** to show progress updated to `100%` automatically.

- **[2:45 – 3:45] Dynamic Skill Refinement & Contextual AI Help**
  - Show the **Explainable Skill Signals** card on **Dashboard** (`sample_count / 5` guardrail).
  - Complete additional tasks / click **Recalculate** to show the deterministic **Skill Level Updated** banner and explainable `skill_history` note.
  - Click **Explain Page** or type *"How do I filter tasks by status?"* in the side panel to demonstrate structured JSON explanations (showing the `AI · groq` or `Built-in` source badge).
  - Demonstrate **Skip**, **Dismiss**, and **Show Guide** controls.

- **[3:45 – 4:45] Analytics, SUS Survey & Privacy Controls (`/analytics` → `/settings`)**
  - Open **Analytics → My Progress**: show real Recharts **Skill Progression**, **Most-Used Features**, and earned **Learning Milestones**.
  - Switch to **Feedback & SUS**: toggle the 10-question SUS survey, submit, and show the live computed SUS score (`0–100`).
  - Open **Settings**: show full user control over tracking consent and assistant visibility.

- **[4:45 – 5:00] Closing**
  - Summarize: *SkillGuide AI pairs transparent deterministic intelligence with human-centered design—giving beginners clarity and experts speed.*
