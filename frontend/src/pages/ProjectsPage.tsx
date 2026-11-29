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
      setErrorMsg(extractApiError(err, "Failed to update project status."));
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete project "${project.name}" and all of its tasks?`)) return;
    try {
      await taskflowService.deleteProject(project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to delete project."));
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Projects</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Organize tasks, assign collaborators, and monitor completion progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          {showForm ? "Cancel" : "New Project"}
        </button>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit(onCreate)}
          className="space-y-4 rounded-lg border border-slate-200 bg-white p-5"
          noValidate
        >
          <h2 className="text-sm font-semibold text-slate-900">Create a New Project</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="proj-name" className="block text-xs font-medium text-slate-700">
                Project Name
              </label>
              <input
                id="proj-name"
                type="text"
                {...register("name")}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                placeholder="Website Redesign"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="proj-key" className="block text-xs font-medium text-slate-700">
                Short Key
              </label>
              <input
                id="proj-key"
                type="text"
                {...register("key")}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-blue-600 focus:outline-none"
                placeholder="WEB"
              />
              {errors.key && <p className="mt-1 text-xs text-red-600">{errors.key.message}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="proj-desc" className="block text-xs font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="proj-desc"
              rows={2}
              {...register("description")}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              placeholder="Summarize the goal of this project..."
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {isSubmitting ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">No projects yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Click &ldquo;New Project&rdquo; above to create your first project in TaskFlow.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <article key={p.id} className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                      {p.key}
                    </span>
                    <h2 className="mt-1.5 text-base font-semibold text-slate-900">{p.name}</h2>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label={`Status for ${p.name}`}
                      value={p.status}
                      onChange={(e) =>
                        void handleStatusChange(p, e.target.value as "active" | "completed" | "archived")
                      }
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs capitalize text-slate-700"
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleDelete(p)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {p.description && <p className="mt-2 text-xs leading-relaxed text-slate-600">{p.description}</p>}
              </div>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {p.completed_tasks} of {p.total_tasks} tasks done
                  </span>
                  <span className="font-mono font-medium text-slate-900">{p.progress_percent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full bg-blue-700 transition-all" style={{ width: `${p.progress_percent}%` }} />
                </div>
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" /> {p.member_count} member(s)
                  </span>
                  <Link to={`/tasks?project=${p.id}`} className="font-medium text-blue-700 hover:underline">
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
