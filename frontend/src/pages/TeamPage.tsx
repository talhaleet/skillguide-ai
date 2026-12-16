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
        setErrorMsg(extractApiError(err, "Failed to load team."));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProjectId || !displayName.trim() || !email.trim()) {
      setErrorMsg("Select a project and enter name and email.");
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
      setErrorMsg(extractApiError(err, "Could not add member."));
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(member: TeamMember) {
    if (!window.confirm(`Remove ${member.display_name}?`)) return;
    try {
      await taskflowService.removeTeamMember(member.id);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
    } catch (err) {
      setErrorMsg(extractApiError(err, "Could not remove member."));
    }
  }

  const projectNameById = Object.fromEntries(projects.map((p) => [p.id, p.name]));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Team</h1>
        <p className="mt-0.5 text-sm text-zinc-500">Manage project collaborators.</p>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleAddMember}
        className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs"
      >
        <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
          <UserPlus className="h-4 w-4 text-teal-700" aria-hidden="true" />
          Add Member
        </h2>

        {projects.length === 0 ? (
          <p className="text-xs text-zinc-500">Create a project first to add members.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label="Select project"
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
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
              placeholder="Member name"
              className="rounded-xl border border-stone-300 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@example.com"
              className="rounded-xl border border-stone-300 px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
            />
            <div className="flex gap-2">
              <select
                aria-label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value as "owner" | "member" | "viewer")}
                className="flex-1 rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="member">Member</option>
                <option value="owner">Owner</option>
                <option value="viewer">Viewer</option>
              </select>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {saving ? "..." : "Add"}
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="overflow-x-auto rounded-2xl border border-stone-200/80 bg-white shadow-xs">
        {loading ? (
          <p className="p-6 text-sm text-zinc-500">Loading...</p>
        ) : members.length === 0 ? (
          <p className="p-10 text-center text-sm text-zinc-500">No team members yet.</p>
        ) : (
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200/80 bg-stone-50/70 text-xs font-medium text-zinc-500">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-stone-50/60">
                  <td className="px-4 py-3 font-medium text-zinc-900">{m.display_name}</td>
                  <td className="px-4 py-3 text-xs text-zinc-600">{m.email}</td>
                  <td className="px-4 py-3 text-xs text-zinc-700">{projectNameById[m.project_id] ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs capitalize text-zinc-700">
                      {m.member_role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void handleRemove(m)}
                      className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-600"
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
