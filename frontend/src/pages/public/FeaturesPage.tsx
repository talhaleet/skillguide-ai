import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CheckSquare,
  ClipboardCheck,
  Compass,
  ShieldCheck,
  Users,
} from "lucide-react";

const features = [
  {
    icon: ClipboardCheck,
    title: "Quick skill check",
    description: "A short 6-question check sets your starting guidance level right away.",
  },
  {
    icon: Compass,
    title: "Contextual guide",
    description: "Page-aware tips that match your current screen and stay out of the way.",
  },
  {
    icon: CheckSquare,
    title: "Projects & tasks",
    description: "Create projects, organize tasks, set priorities, and track completion.",
  },
  {
    icon: Users,
    title: "Team collaboration",
    description: "Add collaborators to projects, assign owners, and stay in sync.",
  },
  {
    icon: BarChart3,
    title: "Progress insights",
    description: "View your skill growth, completed guides, and activity at a glance.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy controls",
    description: "Opt in or out of personalization anytime directly from Settings.",
  },
];

export function FeaturesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="max-w-xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Features</span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
          Everything you need to work faster.
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Simple project management paired with guidance that adapts as you go.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-zinc-900">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{description}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 flex flex-col items-center justify-between gap-4 rounded-2xl bg-teal-700 px-6 py-8 text-white sm:flex-row sm:px-8">
        <div>
          <h2 className="text-lg font-bold">Ready to try it?</h2>
          <p className="mt-1 text-sm text-teal-100">Create your free account in less than a minute.</p>
        </div>
        <Link
          to="/register"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-teal-800 transition-colors hover:bg-teal-50"
        >
          Get started <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
