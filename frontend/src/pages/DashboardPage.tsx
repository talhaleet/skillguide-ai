import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckSquare, ClipboardCheck, FolderKanban, RefreshCw, ShieldCheck } from "lucide-react";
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Hi, {user?.profile.full_name}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">Here is your workspace overview.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/projects"
            className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800"
          >
            New Project
          </Link>
          <Link
            to="/tasks"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-100"
          >
            Tasks
          </Link>
        </div>
      </div>

      {user && !user.profile.onboarding_completed && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <ClipboardCheck className="h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-teal-950">Take the 2-minute skill check</h2>
              <p className="text-xs text-teal-800/80">Personalize your workspace tips right away.</p>
            </div>
          </div>
          <Link
            to="/assessment"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
          >
            Start <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Metrics */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/projects"
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-colors hover:border-teal-300"
        >
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>Projects</span>
            <FolderKanban className="h-4 w-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">{loading ? "—" : projects.length}</p>
        </Link>

        <Link
          to="/tasks"
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-colors hover:border-teal-300"
        >
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>Tasks Done</span>
            <CheckSquare className="h-4 w-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-zinc-900">
            {loading ? "—" : `${doneTasks} / ${tasks.length}`}
          </p>
        </Link>

        <Link
          to="/assessment"
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition-colors hover:border-teal-300"
        >
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>Skill Level</span>
            <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold capitalize text-zinc-900">
            {loading ? "—" : (skill?.current_level ?? "Beginner")}
          </p>
        </Link>
      </section>

      {/* Skill Breakdown */}
      {skill && (
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">
                Skill Score · {Math.round(skill.composite_score)}/100
              </h2>
              <p className="text-xs text-zinc-500">
                {skill.sample_count} tracked activities
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const updated = await onboardingService.recalculateSkill();
                setSkill(updated);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-100"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              Refresh
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "Assessment", value: skill.assessment_score },
              { label: "Completion", value: skill.completion_score },
              { label: "Accuracy", value: skill.error_score },
              { label: "Speed", value: skill.time_score },
              { label: "Independence", value: skill.help_score },
            ].map((sig) => (
              <div key={sig.label} className="rounded-xl bg-stone-50 p-3">
                <p className="text-[11px] text-zinc-500">{sig.label}</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-zinc-900">
                  {Math.round(sig.value)}%
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent Projects */}
      <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-sm font-semibold text-zinc-900">Recent Projects</h2>
          <Link to="/projects" className="text-xs font-medium text-teal-700 hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <p className="py-6 text-sm text-zinc-500">Loading...</p>
        ) : projects.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-medium text-zinc-900">No projects yet</p>
            <Link
              to="/projects"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
            >
              Create Project <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {projects.slice(0, 5).map((p) => (
              <div key={p.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-700">
                      {p.key}
                    </span>
                    <span className="truncate text-sm font-medium text-zinc-900">{p.name}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {p.completed_tasks}/{p.total_tasks} tasks · {p.member_count} member{p.member_count === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:w-44">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <div className="h-full rounded-full bg-teal-600" style={{ width: `${p.progress_percent}%` }} />
                  </div>
                  <span className="w-8 text-right font-mono text-xs text-zinc-600">{p.progress_percent}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
