import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, CheckCircle2, Lock, MessageSquarePlus } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  analyticsService,
  type AdminAnalytics,
  type FeedbackRecord,
  type UserAnalytics,
} from "../services/analyticsService";
import { extractApiError } from "../services/api";

const SUS_STATEMENTS = [
  "I think that I would like to use SkillGuide AI frequently.",
  "I found the system unnecessarily complex.",
  "I thought the system was easy to use.",
  "I think that I would need the support of a technical person to be able to use this system.",
  "I found the various functions in this system were well integrated.",
  "I thought there was too much inconsistency in this system.",
  "I would imagine that most people would learn to use this system very quickly.",
  "I found the system very cumbersome to use.",
  "I felt very confident using the system.",
  "I needed to learn a lot of things before I could get going with this system.",
];

type TabKey = "user" | "feedback" | "admin";

export function AnalyticsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabKey>("user");
  const [userStats, setUserStats] = useState<UserAnalytics | null>(null);
  const [adminStats, setAdminStats] = useState<AdminAnalytics | null>(null);
  const [myFeedback, setMyFeedback] = useState<FeedbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Feedback & SUS state
  const [rating, setRating] = useState(4);
  const [category, setCategory] = useState<"usability" | "guidance" | "bug" | "suggestion" | "sus">("usability");
  const [comment, setComment] = useState("");
  const [includeSus, setIncludeSus] = useState(false);
  const [susScores, setSusScores] = useState<number[]>(Array(10).fill(3));
  const [submitting, setSubmitting] = useState(false);
  const [fbSuccess, setFbSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [u, fb] = await Promise.all([
          analyticsService.getUserAnalytics(),
          analyticsService.listMyFeedback(),
        ]);
        setUserStats(u);
        setMyFeedback(fb);

        if (user?.role === "admin") {
          const a = await analyticsService.getAdminAnalytics();
          setAdminStats(a);
        }
      } catch (err) {
        setErrorMsg(extractApiError(err, "Unable to load analytics."));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [user?.role]);

  async function handleSubmitFeedback(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFbSuccess(null);
    setErrorMsg(null);
    try {
      const saved = await analyticsService.submitFeedback({
        context_page: "/analytics",
        rating,
        category: includeSus ? "sus" : category,
        comment,
        sus_scores: includeSus ? susScores : undefined,
      });
      setMyFeedback((prev) => [saved, ...prev]);
      setComment("");
      setFbSuccess(
        saved.sus_score !== null
          ? `Feedback saved! Computed System Usability Scale (SUS) score: ${saved.sus_score}/100.`
          : "Thank you — your feedback has been recorded."
      );
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to submit feedback."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Learning &amp; Usability Analytics</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Real metrics from Neon PostgreSQL — zero fabricated statistics.
          </p>
        </div>

        <div className="flex rounded-md border border-slate-200 bg-white p-0.5 text-xs font-medium" role="tablist">
          {(
            [
              ["user", "My Progress"],
              ["feedback", "Feedback & SUS"],
              ["admin", "Admin Cohort"],
            ] as Array<[TabKey, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`rounded px-3 py-1.5 transition-colors ${
                tab === key ? "bg-blue-900 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading live analytics...</p>
      ) : tab === "user" && userStats ? (
        <div className="space-y-6">
          {/* Summary KPI Row */}
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Current Skill Level</p>
              <p className="mt-1 text-xl font-semibold capitalize text-slate-900">{userStats.current_level}</p>
              <p className="mt-0.5 font-mono text-xs text-slate-500">Score: {Math.round(userStats.composite_score)}/100</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Tutorials Completed</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">
                {userStats.tutorials_completed} / {userStats.tutorials_total}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{userStats.tutorials_remaining} remaining</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Help Requests</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{userStats.help_requests_count}</p>
              <p className="mt-0.5 text-xs text-slate-500">Manual assistant queries</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs font-medium text-slate-500">Tracked Interactions</p>
              <p className="mt-1 text-xl font-semibold text-slate-900">{userStats.total_events_count}</p>
              <p className="mt-0.5 text-xs text-slate-500">{userStats.sample_count} scored signals</p>
            </div>
          </section>

          {/* Charts */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Skill Progression History</h2>
              <p className="mt-0.5 text-xs text-slate-500">Recorded composite scores over time</p>
              <div className="mt-4 h-56">
                {userStats.skill_progression.length === 0 ? (
                  <p className="py-16 text-center text-xs text-slate-500">
                    Complete the initial skill check to start tracking progression.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={userStats.skill_progression.map((pt, i) => ({
                        step: `#${i + 1}`,
                        score: Math.round(pt.score),
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="step" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="score" stroke="#1e3a8a" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Most-Used Features</h2>
              <p className="mt-0.5 text-xs text-slate-500">Interaction counts by TaskFlow section</p>
              <div className="mt-4 h-56">
                {userStats.most_used_features.length === 0 ? (
                  <p className="py-16 text-center text-xs text-slate-500">No feature activity logged yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={userStats.most_used_features}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="feature_key" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </section>

          {/* Achievements */}
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Award className="h-4 w-4 text-blue-900" aria-hidden="true" />
              Learning Milestones
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {userStats.achievements.map((ach) => (
                <div
                  key={ach.key}
                  className={`rounded-md border p-3.5 ${
                    ach.earned ? "border-green-200 bg-green-50/50" : "border-slate-200 bg-slate-50 opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-900">{ach.title}</p>
                    {ach.earned && <CheckCircle2 className="h-4 w-4 text-green-700" aria-label="Earned" />}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{ach.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : tab === "feedback" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSubmitFeedback}
            className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <MessageSquarePlus className="h-4 w-4 text-blue-900" aria-hidden="true" />
              Submit Usability Feedback &amp; SUS Survey
            </h2>

            {fbSuccess && (
              <div role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-xs text-green-800">
                {fbSuccess}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fb-rating" className="block text-xs font-medium text-slate-700">
                  Overall Experience Rating (1–5)
                </label>
                <select
                  id="fb-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} / 5
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="fb-category" className="block text-xs font-medium text-slate-700">
                  Category
                </label>
                <select
                  id="fb-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as "usability" | "guidance" | "bug" | "suggestion" | "sus")
                  }
                  className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="usability">Usability</option>
                  <option value="guidance">Onboarding Guidance</option>
                  <option value="suggestion">Suggestion</option>
                  <option value="bug">Bug Report</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="fb-comment" className="block text-xs font-medium text-slate-700">
                Open-Ended Feedback
              </label>
              <textarea
                id="fb-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What worked well or felt confusing during onboarding?"
                className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={includeSus}
                onChange={(e) => setIncludeSus(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Include the 10-question System Usability Scale (SUS) questionnaire
            </label>

            {includeSus && (
              <div className="space-y-3 rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-900">
                  Rate each statement from 1 (Strongly Disagree) to 5 (Strongly Agree)
                </p>
                {SUS_STATEMENTS.map((stmt, idx) => (
                  <div key={stmt} className="flex flex-col gap-1.5 border-b border-slate-200/70 pb-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-xs text-slate-700">
                      {idx + 1}. {stmt}
                    </span>
                    <select
                      aria-label={`SUS item ${idx + 1}`}
                      value={susScores[idx]}
                      onChange={(e) => {
                        const next = [...susScores];
                        next[idx] = Number(e.target.value);
                        setSusScores(next);
                      }}
                      className="w-20 shrink-0 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h3 className="text-sm font-semibold text-slate-900">Your Submissions</h3>
            {myFeedback.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">No feedback submitted yet.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {myFeedback.map((fb) => (
                  <li key={fb.id} className="rounded border border-slate-100 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize text-slate-900">{fb.category}</span>
                      <span className="font-mono text-slate-600">{fb.rating}/5</span>
                    </div>
                    {fb.sus_score !== null && (
                      <p className="mt-1 font-mono text-[11px] text-blue-900">SUS Score: {fb.sus_score}/100</p>
                    )}
                    {fb.comment && <p className="mt-1 text-slate-600">{fb.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : adminStats ? (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Total Users</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{adminStats.total_users}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Tutorial Completion Rate</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{adminStats.tutorial_completion_rate}%</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Avg. Time to First Success</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {adminStats.avg_time_to_first_success_sec !== null
                  ? `${adminStats.avg_time_to_first_success_sec}s`
                  : "—"}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Average SUS Score</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {adminStats.avg_sus_score !== null ? `${adminStats.avg_sus_score}/100` : "—"}
              </p>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Skill Tier Distribution</h2>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={adminStats.skill_distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="level" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1e3a8a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Common Error Hotspots</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Total Help Requests: {adminStats.total_help_requests} ({adminStats.avg_help_requests_per_user}/user)
              </p>
              {adminStats.common_errors.length === 0 ? (
                <p className="py-16 text-center text-xs text-slate-500">No failed actions recorded yet.</p>
              ) : (
                <div className="mt-4 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={adminStats.common_errors}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="feature_key" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#b91c1c" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
          <Lock className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
          <h2 className="mt-2 text-sm font-semibold text-slate-900">Administrator Access Required</h2>
          <p className="mt-1 text-xs text-slate-500">
            Cohort-wide analytics are restricted to accounts with the <code className="font-mono">admin</code> role.
          </p>
        </div>
      )}
    </div>
  );
}
