import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

const heuristics = [
  "Visibility of system status — clear skill badges, progress bars, and loading states.",
  "Match between system and real world — plain language for novices, concise terms for experts.",
  "User control and freedom — Skip, Dismiss, Next, Previous, and Show Again on all guidance.",
  "Consistency and standards — unified navigation, tables, forms, and Lucide icons.",
  "Error prevention & recovery — Zod + Pydantic validation and actionable error messages.",
  "Accessibility & inclusive design — WCAG 2.2 AA contrast, keyboard navigation, and ARIA landmarks.",
];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">About the Project</span>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
        Human Computer Interaction — Project 23
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        <strong>SkillGuide AI</strong> is a semester Human Computer Interaction (HCI) project exploring how adaptive
        onboarding can reduce cognitive load for beginners while eliminating friction for experienced users. Rather than
        treating onboarding as a static overlay, SkillGuide AI embeds a contextual assistant inside{" "}
        <strong>TaskFlow</strong>, a working project-management web application.
      </p>

      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Core HCI Principles Applied</h2>
        <ul className="mt-4 space-y-2.5">
          {heuristics.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-800" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Architecture &amp; Integrity</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Built with an independent React + TypeScript + Vite frontend and a FastAPI + SQLAlchemy + Alembic backend
          persisted on Neon PostgreSQL. All formative research templates and usability evaluation instruments follow
          strict academic integrity with zero fabricated participant data.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to="/contact"
            className="rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            Join the Usability Study
          </Link>
          <Link
            to="/features"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Explore Features
          </Link>
        </div>
      </section>
    </div>
  );
}
