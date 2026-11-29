import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl font-semibold text-slate-900">
          Welcome, {user?.profile.full_name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Your TaskFlow workspace foundation is active and connected to SkillGuide AI.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-green-700" aria-hidden="true" />
            Account &amp; Profile Active
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Signed in as <span className="font-medium text-slate-900">{user?.email}</span>
            {user?.profile.job_role ? ` · ${user.profile.job_role}` : ""}.
          </p>
          <Link
            to="/settings"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
          >
            Manage profile &amp; privacy settings <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-blue-800" aria-hidden="true" />
            Interaction Tracking Status
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Privacy-safe behaviour tracking is currently{" "}
            <span className="font-medium text-slate-900">
              {user?.profile.tracking_consent ? "Enabled" : "Disabled"}
            </span>
            .
          </p>
          <p className="mt-2 text-xs text-slate-500">
            No passwords or personal form text are ever recorded.
          </p>
        </div>
      </section>
    </div>
  );
}
