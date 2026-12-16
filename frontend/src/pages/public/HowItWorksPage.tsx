import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Create your account",
    detail: "Sign up in seconds and choose your personalization preferences.",
  },
  {
    step: "02",
    title: "Take a quick skill check",
    detail: "Answer 6 brief questions so your workspace starts at the right level.",
  },
  {
    step: "03",
    title: "Work with tailored guidance",
    detail: "Manage projects and tasks while tips automatically simplify as you progress.",
  },
];

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="max-w-xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">How It Works</span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">
          Three simple steps to get started.
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          No lengthy product tours—just relevant help when you need it.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((item) => (
          <div key={item.step} className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
            <span className="font-mono text-xs font-semibold text-teal-700">{item.step}</span>
            <h2 className="mt-3 text-base font-semibold text-zinc-900">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-12">
        <Link
          to="/register"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
        >
          Start now <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
