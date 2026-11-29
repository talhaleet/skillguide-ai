import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FolderKanban,
  Layers,
  ShieldCheck,
  Sliders,
} from "lucide-react";

type TierKey = "beginner" | "intermediate" | "expert";

const tierPreview: Record<
  TierKey,
  {
    label: string;
    quizRange: string;
    panelState: string;
    headline: string;
    description: string;
    bullets: string[];
  }
> = {
  beginner: {
    label: "Beginner",
    quizRange: "0% – 39%",
    panelState: "Expanded step-by-step walkthrough",
    headline: "Guided, plain-language onboarding",
    description:
      "New to project-management tools? SkillGuide AI breaks every workflow into small, clear steps with plain terminology and safe recovery hints.",
    bullets: [
      "Step-by-step checklists for creating your first project and task",
      "Plain-language explanations of keys, statuses, and task ownership",
      "Skip, Dismiss, or Show Again controls always visible",
    ],
  },
  intermediate: {
    label: "Intermediate",
    quizRange: "40% – 74%",
    panelState: "Compact workflow tips",
    headline: "Concise tips without basic hand-holding",
    description:
      "Comfortable with task lists already? SkillGuide AI skips basic definitions and highlights TaskFlow filters, inline status updates, and team roles.",
    bullets: [
      "Short checklist hints focused on faster triage and filtering",
      "Lower-frequency prompts that stay out of your workspace",
      "Transparent skill signals showing progress toward Expert tier",
    ],
  },
  expert: {
    label: "Expert",
    quizRange: "75% – 100%",
    panelState: "Collapsed on-demand help",
    headline: "Zero interruptions, full speed",
    description:
      "Experienced with Jira, Linear, or Notion? SkillGuide AI starts collapsed so you get maximum screen space and on-demand help only when you ask.",
    bullets: [
      "Side panel stays minimized until you click 'Show Guide'",
      "Concise power-user reference notes when requested",
      "Full visibility into deterministic skill history and analytics",
    ],
  },
};

export function HomePage() {
  const [selectedTier, setSelectedTier] = useState<TierKey>("beginner");
  const active = tierPreview[selectedTier];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-900">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Adaptive HCI Onboarding for TaskFlow
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Software onboarding that adapts to your actual skill level.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Stop forcing beginners and power users through the same static product tour. SkillGuide AI assesses your
              familiarity, learns from your real TaskFlow interactions, and delivers the right depth of guidance at the
              right moment.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-md bg-blue-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
              >
                Start Free Assessment <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                See How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3-Tier Skill Preview */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-slate-900">Preview How Guidance Adapts</h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a skill tier below to see how the SkillGuide AI side panel adjusts inside TaskFlow.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4" role="tablist" aria-label="Skill tier preview">
            {(["beginner", "intermediate", "expert"] as TierKey[]).map((tier) => (
              <button
                key={tier}
                type="button"
                role="tab"
                aria-selected={selectedTier === tier}
                onClick={() => setSelectedTier(tier)}
                className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  selectedTier === tier
                    ? "bg-blue-900 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {tierPreview[tier].label} ({tierPreview[tier].quizRange})
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3" role="tabpanel">
            <div className="lg:col-span-2">
              <span className="inline-block rounded bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-900">
                Panel Behaviour: {active.panelState}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-slate-900">{active.headline}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{active.description}</p>
              <ul className="mt-4 space-y-2">
                {active.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sample Side Panel View
              </p>
              <div className="mt-3 rounded-md border border-slate-200 bg-white p-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-semibold text-slate-900">TaskFlow: Projects</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {active.label}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {selectedTier === "beginner" &&
                    "Step 1 of 3: Click 'New Project' to give your work a name and a short key like 'HCI'. We'll guide you through adding your first task next."}
                  {selectedTier === "intermediate" &&
                    "Tip: Keep project keys short (3–4 letters) for quick task filtering. Progress bars update automatically from Done tasks."}
                  {selectedTier === "expert" &&
                    "Assistant minimized. Click 'Show Guide' in the header anytime for keyboard tips or contextual explanations."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-5">
              <FolderKanban className="h-5 w-5 text-blue-900" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">Real TaskFlow Workspace</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Create projects, manage tasks, assign team members, track real completion progress, and review
                notifications backed by Neon PostgreSQL.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-5">
              <Sliders className="h-5 w-5 text-blue-900" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">Transparent Skill Scoring</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                A deterministic weighted engine combines your assessment with task completion, error rate, help
                requests, and timing—never a black box.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-5">
              <ShieldCheck className="h-5 w-5 text-blue-900" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">Privacy &amp; User Control</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Every tutorial can be skipped, dismissed, or reopened. Tracking consent is explicit and never captures
                passwords or private text.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Layers className="mt-0.5 h-5 w-5 text-blue-900" aria-hidden="true" />
              <div>
                <h3 className="text-base font-semibold text-slate-900">Ready to try adaptive onboarding?</h3>
                <p className="text-sm text-slate-600">
                  Create an account in under a minute and take the 6-question skill check.
                </p>
              </div>
            </div>
            <Link
              to="/register"
              className="shrink-0 rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
