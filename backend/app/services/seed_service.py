from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.onboarding import AssessmentQuestion, Tutorial, TutorialStep

SEED_QUESTIONS = [
    {
        "category": "navigation",
        "order_index": 1,
        "prompt": "In a project-management workspace like TaskFlow, what is the primary role of the persistent left sidebar?",
        "options": [
            "To edit individual task descriptions directly",
            "To switch quickly between core workspace sections such as Dashboard, Projects, Tasks, Team, and Settings",
            "To store deleted files permanently",
            "To display error logs only",
        ],
        "correct_option_index": 1,
        "explanation": "A persistent sidebar provides consistent, recognition-based navigation across major workspace areas without losing context.",
    },
    {
        "category": "workspace",
        "order_index": 2,
        "prompt": "How are Projects and Tasks typically related in a structured workspace?",
        "options": [
            "Tasks contain multiple unrelated projects",
            "Projects and tasks are completely separate with no link",
            "A Project groups related Tasks, team members, and overall completion progress toward one goal",
            "Only administrators can view tasks inside a project",
        ],
        "correct_option_index": 2,
        "explanation": "Projects act as containers that organize related tasks, collaborators, and progress metrics.",
    },
    {
        "category": "projects",
        "order_index": 3,
        "prompt": "Why does TaskFlow ask for a short Project Key (e.g., 'HCI' or 'WEB') when creating a new project?",
        "options": [
            "It serves as a concise identifier to quickly recognize and filter work across the workspace",
            "It encrypts the user's password",
            "It limits the project to 3 tasks maximum",
            "It automatically emails all internet users",
        ],
        "correct_option_index": 0,
        "explanation": "Short project keys make projects and tasks immediately scannable in lists, filters, and boards.",
    },
    {
        "category": "tasks",
        "order_index": 4,
        "prompt": "Which status sequence best represents a standard task workflow from start to finish?",
        "options": [
            "Done -> Review -> Todo -> In Progress",
            "Todo -> In Progress -> Review -> Done",
            "Archived -> Todo -> Deleted",
            "In Progress -> Todo -> Done -> Review",
        ],
        "correct_option_index": 1,
        "explanation": "Moving tasks through Todo, In Progress, Review, and Done keeps team visibility clear at every stage.",
    },
    {
        "category": "assignment",
        "order_index": 5,
        "prompt": "What is the main benefit of assigning a specific team member as the owner of a task?",
        "options": [
            "It hides the task from everyone else on the project",
            "It establishes clear accountability so everyone knows who is responsible for moving the task forward",
            "It automatically marks the task as Done",
            "It prevents anyone from changing the task priority",
        ],
        "correct_option_index": 1,
        "explanation": "Clear ownership prevents duplicated work and ensures tasks do not stall unnoticed.",
    },
    {
        "category": "progress",
        "order_index": 6,
        "prompt": "How is a project's completion percentage most accurately calculated in TaskFlow?",
        "options": [
            "By counting how many times the page was refreshed",
            "By dividing the number of tasks marked 'Done' by the total number of tasks in that project",
            "By counting only high-priority tasks",
            "By the number of team members invited",
        ],
        "correct_option_index": 1,
        "explanation": "Tracking completed tasks divided by total tasks gives an objective, real-time indicator of project progress.",
    },
]

SEED_TUTORIALS = [
    # Dashboard
    {
        "slug": "dashboard-beginner",
        "title": "Welcome to Your TaskFlow Dashboard",
        "description": "A step-by-step orientation to your workspace summary, navigation, and first learning goals.",
        "target_level": "beginner",
        "feature_key": "dashboard",
        "format": "walkthrough",
        "estimated_minutes": 2,
        "order_index": 1,
        "steps": [
            (1, "Understand the Sidebar", "Use the left navigation bar to move between Projects, Tasks, Team, Notifications, Analytics, and Settings.", "Notice the Projects link on the left.", "You can always return here by clicking Dashboard."),
            (2, "Read Your Progress Cards", "The top summary cards show your active projects, completed tasks, and current SkillGuide level.", "Review your current skill badge.", "Your skill badge updates automatically as you complete real work."),
            (3, "Start Your First Project", "Click 'Projects' in the sidebar or the 'New Project' button to create your first workspace project.", "Open the Projects page.", "You can skip or dismiss this panel anytime."),
        ],
    },
    {
        "slug": "dashboard-intermediate",
        "title": "Dashboard Quick-Start & Shortcuts",
        "description": "Concise overview of workspace metrics and fastest path to organizing tasks.",
        "target_level": "intermediate",
        "feature_key": "dashboard",
        "format": "checklist",
        "estimated_minutes": 1,
        "order_index": 2,
        "steps": [
            (1, "Monitor Active Progress", "Use project progress bars on the dashboard to spot stalled work immediately.", "Check your active projects list.", "Click any project to jump straight into its filtered tasks."),
            (2, "Tailor Guidance Density", "Toggle this assistant anytime from the top-right 'Hide Guide' button or Settings.", "Try toggling the panel if you want extra screen space.", "Your preferences persist across sessions."),
        ],
    },
    {
        "slug": "dashboard-expert",
        "title": "Power-User Workspace Tips",
        "description": "Optional tips for rapid navigation and transparent skill signal inspection.",
        "target_level": "expert",
        "feature_key": "dashboard",
        "format": "hint",
        "estimated_minutes": 1,
        "order_index": 3,
        "steps": [
            (1, "Minimal Interruption Mode", "As an Expert user, SkillGuide stays out of your way unless you request help manually.", "Use the top bar 'Show Guide' button only when needed.", "Inspect your live skill signals in Analytics anytime."),
        ],
    },
    # Projects
    {
        "slug": "projects-beginner",
        "title": "Create & Track Your First Project",
        "description": "Learn how to create a project, assign a short key, and monitor its completion bar.",
        "target_level": "beginner",
        "feature_key": "projects",
        "format": "walkthrough",
        "estimated_minutes": 2,
        "order_index": 4,
        "steps": [
            (1, "Open the Create Project Form", "Click 'New Project' to give your work a clear name and a short 2-6 letter key (like 'HCI').", "Click 'New Project'.", "Keys make tasks easy to recognize later."),
            (2, "Add a Short Description", "Describe the project goal in one sentence so collaborators understand the scope.", "Fill in Name, Key, and Description, then click Create.", "You can edit or archive a project anytime."),
            (3, "Watch Progress Update Automatically", "Each project card calculates completion % from its Done tasks automatically.", "Open your new project to add tasks.", "Progress starts at 0% until you complete your first task."),
        ],
    },
    {
        "slug": "projects-intermediate",
        "title": "Organizing Multiple Projects",
        "description": "Use project keys, status states, and direct task filtering.",
        "target_level": "intermediate",
        "feature_key": "projects",
        "format": "checklist",
        "estimated_minutes": 1,
        "order_index": 5,
        "steps": [
            (1, "Use Consistent Keys", "Keep project keys short (3-4 uppercase letters) for fast visual scanning.", "Create or review an active project.", "Archive completed projects to keep your workspace clean."),
        ],
    },
    {
        "slug": "projects-expert",
        "title": "Project Lifecycle Controls",
        "description": "Quick reference for project statuses and cascading cleanup.",
        "target_level": "expert",
        "feature_key": "projects",
        "format": "hint",
        "estimated_minutes": 1,
        "order_index": 6,
        "steps": [
            (1, "Status Transitions", "Switch projects between Active, Completed, and Archived directly from the project card.", "Update a project's status when milestones close.", "Deleting a project removes its child tasks cleanly."),
        ],
    },
    # Tasks
    {
        "slug": "tasks-beginner",
        "title": "Create, Assign & Complete Tasks",
        "description": "Step-by-step guide to adding tasks, assigning owners, and updating statuses.",
        "target_level": "beginner",
        "feature_key": "tasks",
        "format": "walkthrough",
        "estimated_minutes": 3,
        "order_index": 7,
        "steps": [
            (1, "Create a Task Inside a Project", "Select a project, enter a clear action-oriented title (e.g., 'Draft user survey'), and choose a priority.", "Click 'New Task' and submit.", "Start task titles with a verb for clarity."),
            (2, "Assign a Team Member", "Use the Assignee dropdown on a task row to pick who owns the work.", "Assign a task to a teammate.", "Add collaborators on the Team page first if the list is empty."),
            (3, "Move Through Workflow Statuses", "Change status from Todo -> In Progress -> Review -> Done as you make progress.", "Update a task status to Done.", "Marking a task Done immediately updates its project's progress bar."),
        ],
    },
    {
        "slug": "tasks-intermediate",
        "title": "Fast Task Triage & Filtering",
        "description": "Filter by project and status to focus on high-priority work.",
        "target_level": "intermediate",
        "feature_key": "tasks",
        "format": "checklist",
        "estimated_minutes": 1,
        "order_index": 8,
        "steps": [
            (1, "Filter by Project & Status", "Combine the Project and Status dropdowns to isolate 'In Progress' or 'Review' items.", "Apply a status filter.", "Inline dropdowns save immediately without opening modals."),
        ],
    },
    {
        "slug": "tasks-expert",
        "title": "Inline Task Operations",
        "description": "Zero-modal status and assignee updates.",
        "target_level": "expert",
        "feature_key": "tasks",
        "format": "hint",
        "estimated_minutes": 1,
        "order_index": 9,
        "steps": [
            (1, "Direct Inline Updates", "Status and assignee controls update PostgreSQL immediately and trigger assignee notifications.", "Use filters to triage across projects.", "Optional tips only — dismiss anytime."),
        ],
    },
    # Team
    {
        "slug": "team-beginner",
        "title": "Add Collaborators to Projects",
        "description": "Learn how to add team members so you can assign tasks clearly.",
        "target_level": "beginner",
        "feature_key": "team",
        "format": "walkthrough",
        "estimated_minutes": 2,
        "order_index": 10,
        "steps": [
            (1, "Select a Project & Add a Member", "Pick the project, enter your teammate's name and email, and select their role.", "Add a team member.", "Once added, they appear immediately in Task assignee dropdowns."),
        ],
    },
    {
        "slug": "team-intermediate",
        "title": "Role Clarity Across Projects",
        "description": "Distinguish Owners, Members, and Viewers.",
        "target_level": "intermediate",
        "feature_key": "team",
        "format": "checklist",
        "estimated_minutes": 1,
        "order_index": 11,
        "steps": [
            (1, "Assign Appropriate Roles", "Use Owner for leads, Member for active contributors, and Viewer for stakeholders.", "Review member roles.", "Removing a member unassigns their tasks safely without deleting tasks."),
        ],
    },
    # Settings
    {
        "slug": "settings-beginner",
        "title": "Manage Privacy & Guidance Controls",
        "description": "Control interaction tracking consent and default onboarding visibility.",
        "target_level": "beginner",
        "feature_key": "settings",
        "format": "walkthrough",
        "estimated_minutes": 1,
        "order_index": 12,
        "steps": [
            (1, "You Are Always in Control", "Toggle interaction tracking or default assistant visibility anytime on this page.", "Review your privacy toggles.", "SkillGuide AI never captures passwords or private form content."),
        ],
    },
]


def ensure_seed_data(db: Session) -> None:
    """Idempotently seed assessment questions and contextual tutorials."""
    existing_q = db.execute(select(AssessmentQuestion.id)).first()
    if not existing_q:
        for item in SEED_QUESTIONS:
            db.add(
                AssessmentQuestion(
                    category=item["category"],
                    order_index=item["order_index"],
                    prompt=item["prompt"],
                    options_json=item["options"],
                    correct_option_index=item["correct_option_index"],
                    explanation=item["explanation"],
                    weight=1.0,
                )
            )
        db.commit()

    existing_t = db.execute(select(Tutorial.id)).first()
    if not existing_t:
        for t in SEED_TUTORIALS:
            tut = Tutorial(
                slug=t["slug"],
                title=t["title"],
                description=t["description"],
                target_level=t["target_level"],
                feature_key=t["feature_key"],
                format=t["format"],
                estimated_minutes=t["estimated_minutes"],
                order_index=t["order_index"],
            )
            for step_num, s_title, s_exp, s_act, s_hint in t["steps"]:
                tut.steps.append(
                    TutorialStep(
                        step_number=step_num,
                        title=s_title,
                        explanation=s_exp,
                        expected_action=s_act,
                        hint_text=s_hint,
                    )
                )
            db.add(tut)
        db.commit()
