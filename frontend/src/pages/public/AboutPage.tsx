import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

const highlights = [
  "Adapts guidance depth to your real comfort level.",
  "Lets you skip, hide, or reopen help at any time.",
  "Keeps your workspace clean, fast, and distraction-free.",
  "Respects your privacy with opt-in personalization controls.",
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">About</span>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
        Built for teams that want clarity without clutter.
      </h1>
      <p className="mt-4 text-base leading-relaxed text-zinc-600">
        SkillGuide AI pairs a straightforward project workspace with smart, unobtrusive onboarding. New users get clear
        next steps, while experienced users move at full speed.
      </p>

      <ul className="mt-10 space-y-3 border-t border-stone-200 pt-8">
        {highlights.map((item) => (
          <li key={item} className="flex items-start gap-3 text-sm text-zinc-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/register"
          className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
        >
          Get started
        </Link>
        <Link
          to="/contact"
          className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-stone-100"
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}
