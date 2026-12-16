import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CheckSquare,
  Compass,
  FolderKanban,
  ShieldCheck,
  Sliders,
  Users,
} from "lucide-react";

type TierKey = "beginner" | "intermediate" | "expert";

const tierPreview: Record<
  TierKey,
  {
    label: string;
    mode: string;
    summary: string;
    sample: string;
  }
> = {
  beginner: {
    label: "Beginner",
    mode: "Step-by-step guidance",
    summary: "Clear checklists and plain tips for every new screen.",
    sample: "Step 1 of 3: Click 'New Project' to add a project name and short key, then create your first task.",
  },
  intermediate: {
    label: "Intermediate",
    mode: "Concise workflow tips",
    summary: "Quick shortcuts and filters without repeating the basics.",
    sample: "Tip: Use short project keys to filter tasks faster. Progress updates automatically as tasks finish.",
  },
  expert: {
    label: "Expert",
    mode: "On-demand help",
    summary: "Starts minimized so you stay focused and open help only when needed.",
    sample: "Guide hidden. Click 'Guide' in the top bar anytime for quick answers.",
  },
};

const workflowItems = [
  {
    icon: FolderKanban,
    title: "Projects & Progress",
    description: "Group work by project, set short keys, and watch completion update automatically.",
  },
  {
    icon: CheckSquare,
    title: "Fast Task Tracking",
    description: "Filter by project or status and update priorities or assignees in one click.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Invite teammates, assign roles, and keep ownership clear across every project.",
  },
  {
    icon: BarChart3,
    title: "Clear Progress Insights",
    description: "See skill growth, completed guides, and workspace activity in one clean view.",
  },
];

export function HomePage() {
  const [selectedTier, setSelectedTier] = useState<TierKey>("beginner");
  const active = tierPreview[selectedTier];

  return (
    <div>
      {/* 2-Column Hero with Right Image */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pb-24 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Smart onboarding for TaskFlow
            </span>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
              Onboarding that matches your pace.
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-zinc-600">
              SkillGuide AI adapts workspace guidance to your experience level—helpful when you are new, invisible when
              you are ready.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-800"
              >
                Get started free <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/how-it-works"
                className="rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100"
              >
                How it works
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                2-minute setup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                Skip or hide anytime
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                Privacy-first controls
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-2 shadow-lg">
              <img
                src="/hero-workspace.jpg"
                alt="SkillGuide AI workspace preview showing projects, tasks, and adaptive quick guide"
                className="aspect-video w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Value Strip */}
      <section className="border-y border-stone-200/80 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="text-2xl font-bold text-teal-800">3 Levels</p>
            <p className="mt-1 text-sm text-zinc-600">Beginner, Intermediate, and Expert guidance modes.</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-teal-800">6 Questions</p>
            <p className="mt-1 text-sm text-zinc-600">Quick starting check to tailor your workspace immediately.</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-teal-800">100% Control</p>
            <p className="mt-1 text-sm text-zinc-600">Pause, skip, or toggle personalization whenever you choose.</p>
          </div>
        </div>
      </section>

      {/* Interactive Preview */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-zinc-900">See how guidance adapts</h2>
              <p className="mt-0.5 text-sm text-zinc-500">Pick a level to preview the assistant.</p>
            </div>
            <div className="flex gap-1.5 rounded-xl bg-stone-100 p-1" role="tablist" aria-label="Experience level">
              {(["beginner", "intermediate", "expert"] as TierKey[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  role="tab"
                  aria-selected={selectedTier === tier}
                  onClick={() => setSelectedTier(tier)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selectedTier === tier
                      ? "bg-white text-teal-800 shadow-xs"
                      : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {tierPreview[tier].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid gap-6 border-t border-stone-100 pt-6 md:grid-cols-2" role="tabpanel">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">{active.mode}</span>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{active.summary}</p>
            </div>
            <div className="rounded-xl bg-stone-50 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-900">Projects Guide</span>
                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-medium text-teal-800">
                  {active.label}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-600">{active.sample}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Grid */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="max-w-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Workspace</span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900">
            Simple tools for everyday project work.
          </h2>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {workflowItems.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Teams Choose It */}
      <section className="border-t border-stone-200/80 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <Sliders className="h-5 w-5 text-teal-700" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-zinc-900">Adaptive help</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Guidance scales back automatically as you become more confident.
              </p>
            </div>

            <div>
              <Compass className="h-5 w-5 text-teal-700" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-zinc-900">Context-aware</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Tips always match the page you are on—never generic popups.
              </p>
            </div>

            <div>
              <ShieldCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-zinc-900">Always in your control</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Skip, hide, or restart any guide anytime, with clear privacy settings.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-teal-700 px-6 py-8 text-white sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 className="text-xl font-bold">Ready to start with TaskFlow?</h2>
              <p className="mt-1 text-sm text-teal-100">Create your account and take the 2-minute skill check.</p>
            </div>
            <Link
              to="/register"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-teal-800 transition-colors hover:bg-teal-50"
            >
              Get started free <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
