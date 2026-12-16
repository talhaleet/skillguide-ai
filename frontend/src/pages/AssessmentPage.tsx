import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardCheck, XCircle } from "lucide-react";
import { onboardingService } from "../services/onboardingService";
import { extractApiError } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import type { AssessmentQuestion, AssessmentResult } from "../types/taskflow";

export function AssessmentPage() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    async function load() {
      try {
        const [qs, latest] = await Promise.all([
          onboardingService.getAssessmentQuestions(),
          onboardingService.getLatestAssessment(),
        ]);
        setQuestions(qs);
        if (latest) setResult(latest);
      } catch (err) {
        setError(extractApiError(err, "Unable to load skill check."));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      const elapsed = Math.max(500, Math.round((Date.now() - startTimeRef.current) / Math.max(questions.length, 1)));
      const answers = questions.map((q) => ({
        question_id: q.id,
        selected_option_index: selected[q.id] ?? 0,
        time_spent_ms: elapsed,
      }));
      const res = await onboardingService.submitAssessment(answers);
      setResult(res);
      await refreshUser();
    } catch (err) {
      setError(extractApiError(err, "Failed to submit."));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center text-sm text-zinc-500" role="status">
        Loading...
      </div>
    );
  }

  if (result) {
    const badgeColor =
      result.assigned_level === "expert"
        ? "bg-teal-50 text-teal-800 border-teal-200"
        : result.assigned_level === "intermediate"
          ? "bg-amber-50 text-amber-800 border-amber-200"
          : "bg-stone-100 text-zinc-800 border-stone-200";

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-zinc-500">Your Level</span>
              <h1 className="mt-1 text-2xl font-bold text-zinc-900">
                <span className="capitalize">{result.assigned_level}</span> · {Math.round(result.percentage)}%
              </h1>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${badgeColor}`}>
              {result.assigned_level}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-zinc-600">{result.explanation}</p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Go to Dashboard <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setSelected({});
                setCurrentIdx(0);
                startTimeRef.current = Date.now();
              }}
              className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-stone-100"
            >
              Retake
            </button>
          </div>
        </div>

        <section className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-sm font-semibold text-zinc-900">Answer Review</h2>
          <div className="mt-4 divide-y divide-stone-100">
            {result.reviews.map((rev, i) => (
              <div key={rev.question_id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-zinc-900">
                    {i + 1}. {rev.prompt}
                  </p>
                  {rev.is_correct ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" aria-label="Correct" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-label="Incorrect" />
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-600">
                  Your answer: {rev.options[rev.selected_option_index] ?? "Not answered"}
                </p>
                {!rev.is_correct && (
                  <p className="mt-0.5 text-xs text-teal-800">
                    Correct: {rev.options[rev.correct_option_index]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(selected).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h1 className="text-xl font-bold text-zinc-900">Skill Check</h1>
        </div>
        <span className="text-xs font-medium text-zinc-500">
          {currentIdx + 1} / {questions.length}
        </span>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
        <div
          className="h-full rounded-full bg-teal-600 transition-all"
          style={{ width: `${questions.length ? ((currentIdx + 1) / questions.length) * 100 : 0}%` }}
        />
      </div>

      {currentQuestion && (
        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-xs">
          <span className="inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium capitalize text-zinc-600">
            {currentQuestion.category}
          </span>
          <h2 className="mt-3 text-base font-semibold text-zinc-900">{currentQuestion.prompt}</h2>

          <div className="mt-4 space-y-2.5" role="radiogroup" aria-label={currentQuestion.prompt}>
            {currentQuestion.options_json.map((opt, idx) => {
              const isSelected = selected[currentQuestion.id] === idx;
              return (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                    isSelected
                      ? "border-teal-600 bg-teal-50/70 text-teal-950"
                      : "border-stone-200 bg-white text-zinc-700 hover:bg-stone-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${currentQuestion.id}`}
                    checked={isSelected}
                    onChange={() => setSelected((prev) => ({ ...prev, [currentQuestion.id]: idx }))}
                    className="mt-0.5 h-4 w-4 accent-teal-700"
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-3.5 py-2 text-sm font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                disabled={selected[currentQuestion.id] === undefined}
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!allAnswered || submitting}
                onClick={handleSubmit}
                className="rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Finish"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
