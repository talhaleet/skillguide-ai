import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckSquare, ClipboardCheck, FolderKanban, ShieldCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { taskflowService } from "../services/taskflowService";
import { onboardingService } from "../services/onboardingService";
import type { Project, SkillProfile, TaskItem } from "../types/taskflow";

export function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [skill, setSkill] = useState<SkillProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [p, t, s] = await Promise.all([
          taskflowService.listProjects(),
          taskflowService.listTasks(),
          onboardingService.getSkillProfile(),
        ]);
        setProjects(p);
        setTasks(t);
        setSkill(s);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const doneTasks = tasks.filter((t) => t.status === "done").length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Welcome back, {user?.profile.full_name}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Track your TaskFlow projects, tasks, and adaptive SkillGuide level.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/projects"
            className="rounded-md bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            New Project
          </Link>
          <Link
            to="/tasks"
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            View Tasks
          </Link>
        </div>
      </div>

      {/* Prompt initial assessment if not yet completed */}
      {user && !user.profile.onboarding_completed && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-900" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-blue-950">Complete Your 2-Minute Skill Assessment</h2>
              <p className="mt-0.5 text-xs text-blue-900/80">
                Take a short 6-question check so SkillGuide AI tailors tutorials to Beginner, Intermediate, or Expert.
              </p>
            </div>
          </div>
          <Link
            to="/assessment"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-blue-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            Start Assessment <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Live Metrics */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Projects</span>
            <FolderKanban className="h-4 w-4 text-blue-800" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900">{loading ? "—" : projects.length}</p>
          <Link to="/projects" className="mt-2 inline-block text-xs font-medium text-blue-700 hover:underline">
            Manage projects
          </Link>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Tasks Completed</span>
            <CheckSquare className="h-4 w-4 text-green-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {loading ? "—" : `${doneTasks} / ${tasks.length}`}
          </p>
          <Link to="/tasks" className="mt-2 inline-block text-xs font-medium text-blue-700 hover:underline">
            Open task board
          </Link>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Current Skill Level</span>
            <ShieldCheck className="h-4 w-4 text-blue-800" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold capitalize text-slate-900">
            {loading ? "—" : (skill?.current_level ?? "Beginner")}
          </p>
          <Link to="/assessment" className="mt-2 inline-block text-xs font-medium text-blue-700 hover:underline">
            Review assessment
          </Link>
        </div>
      </section>

      {/* Transparent Skill Estimation Signals */}
      {skill && (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Explainable Skill Signals ({Math.round(skill.composite_score)}/100)
              </h2>
              <p className="text-xs text-slate-500">
                {skill.sample_count < 5
                  ? `${skill.sample_count} of 5 tracked interactions collected before dynamic tier refinement activates.`
                  : `Dynamic estimation active across ${skill.sample_count} tracked interactions.`}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const updated = await onboardingService.recalculateSkill();
                setSkill(updated);
              }}
              className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Recalculate
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-5">
            {[
              { label: "Assessment (35%)", value: skill.assessment_score },
              { label: "Completion (25%)", value: skill.completion_score },
              { label: "Low Errors (15%)", value: skill.error_score },
              { label: "Efficiency (15%)", value: skill.time_score },
              { label: "Independence (10%)", value: skill.help_score },
            ].map((sig) => (
              <div key={sig.label} className="rounded-md border border-slate-100 bg-slate-50 p-3">
                <p className="text-[11px] font-medium text-slate-500">{sig.label}</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900">
                  {Math.round(sig.value)}%
                </p>
              </div>
            ))}
          </div>

          {skill.history.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="text-xs font-medium text-slate-700">Latest Evaluation Note</p>
              <p className="mt-1 text-xs text-slate-600">{skill.history[0].reason}</p>
            </div>
          )}
        </section>
      )}

      {/* Recent Projects */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">Your Projects</h2>
          <Link to="/projects" className="text-xs font-medium text-blue-700 hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <p className="py-6 text-sm text-slate-500">Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium text-slate-900">No projects yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Create your first TaskFlow project to start organizing tasks and tracking progress.
            </p>
            <Link
              to="/projects"
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              Create First Project <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {projects.slice(0, 5).map((p) => (
              <div key={p.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {p.key}
                    </span>
                    <span className="text-sm font-medium text-slate-900">{p.name}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {p.completed_tasks}/{p.total_tasks} tasks done · {p.member_count} member(s)
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:w-48">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full bg-blue-700" style={{ width: `${p.progress_percent}%` }} />
                  </div>
                  <span className="w-9 text-right font-mono text-xs text-slate-700">{p.progress_percent}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
