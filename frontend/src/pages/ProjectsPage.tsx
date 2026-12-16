import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FolderPlus, Trash2, Users } from "lucide-react";
import { taskflowService } from "../services/taskflowService";
import { onboardingService } from "../services/onboardingService";
import { extractApiError } from "../services/api";
import type { Project } from "../types/taskflow";

const createProjectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters."),
  key: z.string().min(2, "Key must be 2–12 characters.").max(12),
  description: z.string().max(2000),
});

type CreateProjectValues = z.infer<typeof createProjectSchema>;

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", key: "", description: "" },
  });

  async function loadProjects() {
    try {
      const data = await taskflowService.listProjects();
      setProjects(data);
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to load projects."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  async function onCreate(values: CreateProjectValues) {
    setErrorMsg(null);
    const start = Date.now();
    try {
      const created = await taskflowService.createProject(values);
      setProjects((prev) => [created, ...prev]);
      reset();
      setShowForm(false);
      void onboardingService.trackEvent({
        event_type: "task_complete",
        page_path: "/projects",
        feature_key: "projects",
        duration_ms: Date.now() - start,
        metadata_json: { action: "create_project" },
      });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Could not create project."));
      void onboardingService.trackEvent({
        event_type: "action_failed",
        page_path: "/projects",
        feature_key: "projects",
        metadata_json: { action: "create_project" },
      });
    }
  }

  async function handleStatusChange(project: Project, status: "active" | "completed" | "archived") {
    try {
      const updated = await taskflowService.updateProject(project.id, { status });
      setProjects((prev) => prev.map((p) => (p.id === project.id ? updated : p)));
      void onboardingService.trackEvent({
        event_type: "feature_use",
        page_path: "/projects",
        feature_key: "projects",
        metadata_json: { action: "update_project_status", status },
      });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to update status."));
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete "${project.name}" and all its tasks?`)) return;
    try {
      await taskflowService.deleteProject(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to delete project."));
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Projects</h1>
          <p className="mt-0.5 text-sm text-zinc-500">Organize work and track progress.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          {showForm ? "Cancel" : "New Project"}
        </button>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit(onCreate)}
          className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="proj-name" className="block text-xs font-medium text-zinc-700">
                Name
              </label>
              <input
                id="proj-name"
                type="text"
                {...register("name")}
                className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
                placeholder="Project name"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="proj-key" className="block text-xs font-medium text-zinc-700">
                Key
              </label>
              <input
                id="proj-key"
                type="text"
                {...register("key")}
                className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 font-mono text-sm uppercase placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
                placeholder="PRJ"
              />
              {errors.key && <p className="mt-1 text-xs text-red-600">{errors.key.message}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="proj-desc" className="block text-xs font-medium text-zinc-700">
              Description
            </label>
            <textarea
              id="proj-desc"
              rows={2}
              {...register("description")}
              className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
              placeholder="Short description (optional)"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {isSubmitting ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-zinc-500">Loading...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-stone-200/80 bg-white p-10 text-center shadow-xs">
          <p className="text-sm font-semibold text-zinc-900">No projects yet</p>
          <p className="mt-1 text-xs text-zinc-500">Click New Project to create one.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="rounded-md bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-700">
                      {p.key}
                    </span>
                    <h2 className="mt-1.5 truncate text-base font-semibold text-zinc-900">{p.name}</h2>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label={`Status for ${p.name}`}
                      value={p.status}
                      onChange={(e) =>
                        void handleStatusChange(p, e.target.value as "active" | "completed" | "archived")
                      }
                      className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs capitalize text-zinc-700"
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDelete(p)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {p.description && <p className="mt-2 text-xs leading-relaxed text-zinc-600">{p.description}</p>}
              </div>

              <div className="mt-5 space-y-2 border-t border-stone-100 pt-3">
                <div className="flex items-center justify-between text-xs text-zinc-600">
                  <span>
                    {p.completed_tasks}/{p.total_tasks} tasks
                  </span>
                  <span className="font-mono font-medium text-zinc-900">{p.progress_percent}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                  <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${p.progress_percent}%` }} />
                </div>
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="inline-flex items-center gap-1 text-zinc-500">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" /> {p.member_count}
                  </span>
                  <Link to={`/tasks?project=${p.id}`} className="font-medium text-teal-700 hover:underline">
                    View tasks →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
