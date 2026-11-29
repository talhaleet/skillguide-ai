import { Link } from "react-router-dom";
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckSquare,
  ClipboardCheck,
  Compass,
  Shield,
  Users,
} from "lucide-react";

const features = [
  {
    icon: ClipboardCheck,
    title: "Initial Skill Assessment",
    description:
      "A concise 6-category quiz evaluates familiarity with navigation, workspaces, projects, tasks, assignment, and progress tracking, with full question-by-question review.",
  },
  {
    icon: Compass,
    title: "Contextual Onboarding Side Panel",
    description:
      "Always aware of your active TaskFlow page and skill tier. Adapts explanations and walkthrough density with Skip, Dismiss, Next, Previous, and Show Again controls.",
  },
  {
    icon: CheckSquare,
    title: "Functional TaskFlow Environment",
    description:
      "Create projects, manage tasks across Todo, In Progress, Review, and Done states, assign team members, and monitor live completion progress.",
  },
  {
    icon: Activity,
    title: "Privacy-Safe Behaviour Tracking",
    description:
      "Captures structural interaction events (page visits, feature usage, errors, help requests, tutorial completions) with explicit user consent.",
  },
  {
    icon: BookOpen,
    title: "Reusable Contextual Tutorials",
    description:
      "Feature-specific walkthroughs, checklists, and power-user hints persisted per user so you never lose your place.",
  },
  {
    icon: BarChart3,
    title: "Explainable Skill Progression & Analytics",
    description:
      "Inspect your composite skill score, historical transitions, and learning milestones backed by real Neon PostgreSQL records.",
  },
  {
    icon: Users,
    title: "Team Collaboration & Notifications",
    description:
      "Invite project collaborators, assign owners to tasks, and receive clear status and skill-change notifications.",
  },
  {
    icon: Shield,
    title: "Deterministic Core + Optional AI",
    description:
      "All auth, permissions, and skill calculations are deterministic in FastAPI. Optional LLM explanations use strict JSON schemas and automatic fallbacks.",
  },
];

export function FeaturesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">Capabilities</span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Built for real usability, not static popups.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Every module in SkillGuide AI is engineered around Human Computer Interaction principles and full-stack
          persistence.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 text-blue-900">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-slate-900">{title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{description}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-lg border border-slate-200 bg-white p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Experience TaskFlow firsthand</h2>
        <p className="mt-1 text-sm text-slate-600">
          Sign up to take the skill assessment and explore adaptive tutorials tailored to your result.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <Link
            to="/register"
            className="rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            Create Account
          </Link>
          <Link
            to="/contact"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Contact Team
          </Link>
        </div>
      </div>
    </div>
  );
}
