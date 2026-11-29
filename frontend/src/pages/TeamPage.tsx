import { useEffect, useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { taskflowService } from "../services/taskflowService";
import { onboardingService } from "../services/onboardingService";
import { extractApiError } from "../services/api";
import type { Project, TeamMember } from "../types/taskflow";

export function TeamPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"owner" | "member" | "viewer">("member");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [p, m] = await Promise.all([taskflowService.listProjects(), taskflowService.listTeam()]);
        setProjects(p);
        setMembers(m);
        if (p.length > 0) setSelectedProjectId(p[0].id);
      } catch (err) {
        setErrorMsg(extractApiError(err, "Failed to load team members."));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId || !displayName.trim() || !email.trim()) {
      setErrorMsg("Select a project and enter both name and email.");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      const added = await taskflowService.addTeamMember(selectedProjectId, {
        display_name: displayName.trim(),
        email: email.trim(),
        member_role: role,
      });
      setMembers((prev) => [...prev, added]);
      setDisplayName("");
      setEmail("");
      void onboardingService.trackEvent({
        event_type: "feature_use",
        page_path: "/team",
        feature_key: "team",
        metadata_json: { action: "add_team_member" },
      });
    } catch (err) {
      setErrorMsg(extractApiError(err, "Could not add team member."));
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(member: TeamMember) {
    if (!window.confirm(`Remove ${member.display_name} from this project?`)) return;
    try {
      await taskflowService.removeTeamMember(member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
    } catch (err) {
      setErrorMsg(extractApiError(err, "Could not remove team member."));
    }
  }

  const projectNameById = Object.fromEntries(projects.map((p) => [p.id, p.name]));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-xl font-semibold text-slate-900">Team Members</h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Add collaborators to your projects so you can assign tasks clearly.
        </p>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleAddMember} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <UserPlus className="h-4 w-4 text-blue-900" aria-hidden="true" />
          Add Collaborator
        </h2>

        {projects.length === 0 ? (
          <p className="text-xs text-slate-500">Create a project first before adding team members.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label="Select project"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Full name"
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@university.edu"
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <select
                aria-label="Member role"
                value={role}
                onChange={(e) => setRole(e.target.value as "owner" | "member" | "viewer")}
                className="flex-1 rounded-md border border-slate-300 bg-white px-2 py-2 text-sm"
              >
                <option value="member">Member</option>
                <option value="owner">Owner</option>
                <option value="viewer">Viewer</option>
              </select>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-60"
              >
                {saving ? "..." : "Add"}
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading team members...</p>
        ) : members.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No team members yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Project</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 text-right font-semibold">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{m.display_name}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{m.email}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{projectNameById[m.project_id] ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs capitalize text-slate-700">
                      {m.member_role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleRemove(m)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${m.display_name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
