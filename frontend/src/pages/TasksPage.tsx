import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { taskflowService } from "../services/taskflowService";
import { onboardingService } from "../services/onboardingService";
import { extractApiError } from "../services/api";
import type { Project, TaskItem, TeamMember } from "../types/taskflow";

export function TasksPage() {
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [projectFilter, setProjectFilter] = useState<string>(searchParams.get("project") ?? "");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create form state
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [assigneeId, setAssigneeId] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadAll() {
    setLoading(true);
    try {
      const [p, m, t] = await Promise.all([
        taskflowService.listProjects(),
        taskflowService.listTeam(),
        taskflowService.listTasks({
          project_id: projectFilter || undefined,
          status_filter: statusFilter || undefined,
        }),
      ]);
      setProjects(p);
      setMembers(m);
      setTasks(t);
      if (!projectId && p.length > 0) {
        setProjectId(projectFilter || p[0].id);
      }
    } catch (err) {
      setErrorMsg(extractApiError(err, "Unable to load tasks."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectFilter, statusFilter]);

  async function handleCreateTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !projectId) {
      setErrorMsg("Please select a project and enter a task title.");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    const start = Date.now();
    try {
      const created = await taskflowService.createTask({
        project_id: projectId,
        title: title.trim(),
        priority,
        assignee_id: assigneeId || null,
      });
      setTasks((prev) => [created, ...prev]);
      setTitle("");
      setAssigneeId("");
      setShowCreate(false);
      void onboardingService.trackEvent({
        event_type: "task_complete",
        page_path: "/tasks",
        feature_key: "tasks",
        duration_ms: Date.now() - start,
        metadata_json: { action: "create_task" },
      });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to create task."));
      void onboardingService.trackEvent({
        event_type: "action_failed",
        page_path: "/tasks",
        feature_key: "tasks",
        metadata_json: { action: "create_task" },
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateTask(
    task: TaskItem,
    patch: { status?: TaskItem["status"]; assignee_id?: string | null }
  ) {
    try {
      const updated = await taskflowService.updateTask(task.id, patch);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
      void onboardingService.trackEvent({
        event_type: patch.status === "done" ? "task_complete" : "feature_use",
        page_path: "/tasks",
        feature_key: "tasks",
        metadata_json: { action: patch.status ? "change_status" : "assign_task" },
      });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Could not update task."));
    }
  }

  async function handleDeleteTask(task: TaskItem) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await taskflowService.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setErrorMsg(extractApiError(err, "Could not delete task."));
    }
  }

  const projectMembersForCreate = members.filter((m) => m.project_id === projectId);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Tasks</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Create tasks, assign teammates, and move work from Todo to Done.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((s) => !s)}
          disabled={projects.length === 0}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {showCreate ? "Cancel" : "New Task"}
        </button>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreateTask} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Create Task</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="task-title" className="block text-xs font-medium text-slate-700">
                Task Title
              </label>
              <input
                id="task-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                placeholder="Draft usability test script"
              />
            </div>

            <div>
              <label htmlFor="task-proj" className="block text-xs font-medium text-slate-700">
                Project
              </label>
              <select
                id="task-proj"
                value={projectId}
                onChange={(e) => {
                  setProjectId(e.target.value);
                  setAssigneeId("");
                }}
                className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.key})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-medium text-slate-700">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high")}
                className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label htmlFor="task-assignee" className="block text-xs font-medium text-slate-700">
                Assignee
              </label>
              <select
                id="task-assignee"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {projectMembersForCreate.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.display_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Create Task"}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by project"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700"
        >
          <option value="">All Statuses</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="review">Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      {/* Task Table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No tasks found</p>
            <p className="mt-1 text-xs text-slate-500">
              {projects.length === 0
                ? "Create a project first on the Projects page, then add tasks here."
                : "Click 'New Task' to add your first task."}
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold">Task</th>
                <th className="px-4 py-3 font-semibold">Project</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Assignee</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tasks.map((task) => {
                const rowMembers = members.filter((m) => m.project_id === task.project_id);
                return (
                  <tr key={task.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{task.title}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{task.project_name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 text-xs font-medium capitalize ${
                          task.priority === "high"
                            ? "bg-red-50 text-red-700"
                            : task.priority === "medium"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Assignee for ${task.title}`}
                        value={task.assignee_id ?? ""}
                        onChange={(e) =>
                          void handleUpdateTask(task, { assignee_id: e.target.value || null })
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                      >
                        <option value="">Unassigned</option>
                        {rowMembers.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.display_name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${task.title}`}
                        value={task.status}
                        onChange={(e) =>
                          void handleUpdateTask(task, { status: e.target.value as TaskItem["status"] })
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                      >
                        <option value="todo">Todo</option>
                        <option value="in_progress">In Progress</option>
                        <option value="review">Review</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void handleDeleteTask(task)}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
