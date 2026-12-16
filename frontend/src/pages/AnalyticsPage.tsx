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

const SURVEY_STATEMENTS = [
  "I would like to use SkillGuide AI frequently.",
  "I found the workspace unnecessarily complex.",
  "I thought the workspace was easy to use.",
  "I would need technical support to use this workspace.",
  "The features in this workspace work well together.",
  "There was too much inconsistency in the interface.",
  "Most people would learn to use this very quickly.",
  "I found the workspace cumbersome to use.",
  "I felt confident using the workspace.",
  "I needed to learn a lot before I could get started.",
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

  const [rating, setRating] = useState(4);
  const [category, setCategory] = useState<"usability" | "guidance" | "bug" | "suggestion" | "sus">("usability");
  const [comment, setComment] = useState("");
  const [includeSurvey, setIncludeSurvey] = useState(false);
  const [surveyScores, setSurveyScores] = useState<number[]>(Array(10).fill(3));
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
        category: includeSurvey ? "sus" : category,
        comment,
        sus_scores: includeSurvey ? surveyScores : undefined,
      });
      setMyFeedback((prev) => [saved, ...prev]);
      setComment("");
      setFbSuccess(
        saved.sus_score !== null
          ? `Feedback saved. Overall score: ${saved.sus_score}/100.`
          : "Thank you — feedback saved."
      );
    } catch (err) {
      setErrorMsg(extractApiError(err, "Failed to submit feedback."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">Analytics</h1>
          <p className="mt-0.5 text-sm text-zinc-500">Track your progress and activity.</p>
        </div>

        <div className="flex rounded-xl bg-stone-200/70 p-1 text-xs font-medium" role="tablist">
          {(
            [
              ["user", "Progress"],
              ["feedback", "Feedback"],
              ["admin", "Team Overview"],
            ] as Array<[TabKey, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                tab === key ? "bg-white text-teal-800 shadow-xs" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-zinc-500">Loading...</p>
      ) : tab === "user" && userStats ? (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Skill Level</p>
              <p className="mt-1 text-xl font-bold capitalize text-zinc-900">{userStats.current_level}</p>
              <p className="mt-0.5 font-mono text-xs text-zinc-500">{Math.round(userStats.composite_score)}/100</p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Guides Completed</p>
              <p className="mt-1 text-xl font-bold text-zinc-900">
                {userStats.tutorials_completed} / {userStats.tutorials_total}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500">{userStats.tutorials_remaining} left</p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Help Requests</p>
              <p className="mt-1 text-xl font-bold text-zinc-900">{userStats.help_requests_count}</p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Total Activity</p>
              <p className="mt-1 text-xl font-bold text-zinc-900">{userStats.total_events_count}</p>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-semibold text-zinc-900">Score History</h2>
              <div className="mt-4 h-56">
                {userStats.skill_progression.length === 0 ? (
                  <p className="py-16 text-center text-xs text-zinc-500">
                    Complete the skill check to track progression.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={userStats.skill_progression.map((pt, i) => ({
                        step: `#${i + 1}`,
                        score: Math.round(pt.score),
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="step" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="score" stroke="#0f766e" strokeWidth={2} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-semibold text-zinc-900">Top Sections</h2>
              <div className="mt-4 h-56">
                {userStats.most_used_features.length === 0 ? (
                  <p className="py-16 text-center text-xs text-zinc-500">No activity yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={userStats.most_used_features}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="feature_key" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
              <Award className="h-4 w-4 text-teal-700" aria-hidden="true" />
              Milestones
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {userStats.achievements.map((ach) => (
                <div
                  key={ach.key}
                  className={`rounded-xl border p-3.5 ${
                    ach.earned ? "border-teal-200 bg-teal-50/50" : "border-stone-200 bg-stone-50 opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-zinc-900">{ach.title}</p>
                    {ach.earned && <CheckCircle2 className="h-4 w-4 text-teal-700" aria-label="Earned" />}
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">{ach.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : tab === "feedback" ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSubmitFeedback}
            className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs lg:col-span-2"
          >
            <h2 className="flex items-center gap-2 text-base font-semibold text-zinc-900">
              <MessageSquarePlus className="h-4 w-4 text-teal-700" aria-hidden="true" />
              Share Feedback
            </h2>

            {fbSuccess && (
              <div role="status" className="rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs text-teal-900">
                {fbSuccess}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fb-rating" className="block text-xs font-medium text-zinc-700">
                  Rating (1–5)
                </label>
                <select
                  id="fb-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="mt-1 block w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} / 5
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="fb-category" className="block text-xs font-medium text-zinc-700">
                  Topic
                </label>
                <select
                  id="fb-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as "usability" | "guidance" | "bug" | "suggestion" | "sus")
                  }
                  className="mt-1 block w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                >
                  <option value="usability">Experience</option>
                  <option value="guidance">Guidance</option>
                  <option value="suggestion">Suggestion</option>
                  <option value="bug">Issue</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="fb-comment" className="block text-xs font-medium text-zinc-700">
                Comments
              </label>
              <textarea
                id="fb-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your feedback..."
                className="mt-1 block w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm placeholder:text-zinc-400 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={includeSurvey}
                onChange={(e) => setIncludeSurvey(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 accent-teal-700"
              />
              Include 10-question experience survey
            </label>

            {includeSurvey && (
              <div className="space-y-2.5 rounded-xl bg-stone-50 p-4">
                <p className="text-xs font-semibold text-zinc-900">1 (Disagree) to 5 (Agree)</p>
                {SURVEY_STATEMENTS.map((stmt, idx) => (
                  <div
                    key={stmt}
                    className="flex flex-col gap-1.5 border-b border-stone-200/70 pb-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="text-xs text-zinc-700">
                      {idx + 1}. {stmt}
                    </span>
                    <select
                      aria-label={`Statement ${idx + 1}`}
                      value={surveyScores[idx]}
                      onChange={(e) => {
                        const next = [...surveyScores];
                        next[idx] = Number(e.target.value);
                        setSurveyScores(next);
                      }}
                      className="w-16 shrink-0 rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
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
              className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {submitting ? "Sending..." : "Submit"}
            </button>
          </form>

          <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-zinc-900">Recent Feedback</h3>
            {myFeedback.length === 0 ? (
              <p className="mt-3 text-xs text-zinc-500">No submissions yet.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {myFeedback.map((fb) => (
                  <li key={fb.id} className="rounded-xl bg-stone-50 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize text-zinc-900">
                        {fb.category === "sus" ? "Survey" : fb.category}
                      </span>
                      <span className="font-mono text-zinc-600">{fb.rating}/5</span>
                    </div>
                    {fb.sus_score !== null && (
                      <p className="mt-1 font-mono text-[11px] text-teal-800">Score: {fb.sus_score}/100</p>
                    )}
                    {fb.comment && <p className="mt-1 text-zinc-600">{fb.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : adminStats ? (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Total Users</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">{adminStats.total_users}</p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Guide Completion</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">{adminStats.tutorial_completion_rate}%</p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Avg. First Action</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">
                {adminStats.avg_time_to_first_success_sec !== null
                  ? `${adminStats.avg_time_to_first_success_sec}s`
                  : "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs">
              <p className="text-xs text-zinc-500">Avg. Experience Score</p>
              <p className="mt-1 text-2xl font-bold text-zinc-900">
                {adminStats.avg_sus_score !== null ? `${adminStats.avg_sus_score}/100` : "—"}
              </p>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-semibold text-zinc-900">Skill Distribution</h2>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={adminStats.skill_distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                    <XAxis dataKey="level" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-semibold text-zinc-900">Common Friction Areas</h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Help requests: {adminStats.total_help_requests} ({adminStats.avg_help_requests_per_user}/user)
              </p>
              {adminStats.common_errors.length === 0 ? (
                <p className="py-16 text-center text-xs text-zinc-500">No issues recorded.</p>
              ) : (
                <div className="mt-4 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={adminStats.common_errors}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                      <XAxis dataKey="feature_key" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#dc2626" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200/80 bg-white p-10 text-center shadow-xs">
          <Lock className="mx-auto h-6 w-6 text-zinc-400" aria-hidden="true" />
          <h2 className="mt-2 text-sm font-semibold text-zinc-900">Admin access required</h2>
          <p className="mt-1 text-xs text-zinc-500">Team-wide overview is available for administrator accounts.</p>
        </div>
      )}
    </div>
  );
}
