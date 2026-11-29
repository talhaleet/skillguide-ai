import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Register & Review Privacy Consent",
    detail:
      "Create your TaskFlow account with transparent disclosure of what interaction events are tracked—and toggle consent anytime in Settings.",
  },
  {
    step: "02",
    title: "Complete the 6-Question Skill Check",
    detail:
      "A deterministic quiz evaluates your familiarity with workspaces, projects, tasks, assignment, and progress tracking, classifying you as Beginner (0–39%), Intermediate (40–74%), or Expert (75–100%).",
  },
  {
    step: "03",
    title: "Work in TaskFlow with Contextual Guidance",
    detail:
      "As you create projects, add teammates, and move tasks to Done, the side panel delivers guidance matched to your current page and skill tier—never forcing you through blocking tours.",
  },
  {
    step: "04",
    title: "Dynamic Skill Refinement & Explainability",
    detail:
      "Once sufficient interaction samples are collected, the weighted scoring engine (Assessment 35%, Task Completion 25%, Error Rate 15%, Task Time 15%, Help Requests 10%) refines your tier and explains every change.",
  },
];

const weights = [
  { signal: "Initial Assessment Performance", weight: "35%", note: "Baseline domain & navigation accuracy" },
  { signal: "Successful Task Completion", weight: "25%", note: "Completed vs. attempted TaskFlow & tutorial tasks" },
  { signal: "Error Rate & Repeated Attempts", weight: "15%", note: "Lower error frequency indicates stronger fluency" },
  { signal: "Task Completion Time", weight: "15%", note: "Efficiency relative to baseline task duration" },
  { signal: "Help Request Frequency", weight: "10%", note: "Manual assistance and contextual hint usage" },
];

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">Methodology</span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          How SkillGuide AI learns and adapts.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Every classification is deterministic, auditable, and explained to the user in plain language.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {steps.map((item) => (
          <div key={item.step} className="rounded-lg border border-slate-200 bg-white p-6">
            <span className="font-mono text-xs font-semibold text-blue-800">STEP {item.step}</span>
            <h2 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p>
          </div>
        ))}
      </div>

      <section className="mt-12 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Deterministic Skill Scoring Model</h2>
        <p className="mt-1 text-sm text-slate-600">
          Minimum sample guardrails (5+ tracked interactions) and boundary hysteresis prevent sudden tier flipping from
          a single fast or slow action.
        </p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4 font-semibold">Signal</th>
                <th className="py-2.5 pr-4 font-semibold">Weight</th>
                <th className="py-2.5 font-semibold">What It Measures</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {weights.map((row) => (
                <tr key={row.signal}>
                  <td className="py-3 pr-4 font-medium text-slate-900">{row.signal}</td>
                  <td className="py-3 pr-4 font-mono text-blue-900">{row.weight}</td>
                  <td className="py-3 text-slate-600">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            Try the Assessment Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
