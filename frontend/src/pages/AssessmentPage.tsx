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
        if (latest) {
          setResult(latest);
        }
      } catch (err) {
        setError(extractApiError(err, "Unable to load assessment questions."));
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
      setError(extractApiError(err, "Failed to submit assessment."));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center text-sm text-slate-600" role="status">
        Loading initial skill assessment...
      </div>
    );
  }

  if (result) {
    const badgeColor =
      result.assigned_level === "expert"
        ? "bg-green-50 text-green-800 border-green-200"
        : result.assigned_level === "intermediate"
          ? "bg-amber-50 text-amber-800 border-amber-200"
          : "bg-blue-50 text-blue-900 border-blue-200";

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Initial Assessment Result
              </span>
              <h1 className="mt-1 text-2xl font-semibold text-slate-900">
                Estimated Skill Level:{" "}
                <span className="capitalize">{result.assigned_level}</span> ({Math.round(result.percentage)}%)
              </h1>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${badgeColor}`}>
              {result.assigned_level}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">{result.explanation}</p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              Continue to TaskFlow <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setSelected({});
                setCurrentIdx(0);
                startTimeRef.current = Date.now();
              }}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Retake Assessment
            </button>
          </div>
        </div>

        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="text-base font-semibold text-slate-900">Question-by-Question Review</h2>
          <p className="mt-1 text-xs text-slate-500">
            Review how your initial level was calculated across all 6 workflow categories.
          </p>

          <div className="mt-4 space-y-4">
            {result.reviews.map((rev, i) => (
              <div key={rev.question_id} className="rounded-md border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">
                    {i + 1}. {rev.prompt}
                  </p>
                  {rev.is_correct ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" aria-label="Correct" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-label="Incorrect" />
                  )}
                </div>
                <p className="mt-1.5 text-xs text-slate-600">
                  <span className="font-medium">Your answer:</span>{" "}
                  {rev.options[rev.selected_option_index] ?? "Not answered"}
                </p>
                {!rev.is_correct && (
                  <p className="mt-1 text-xs text-green-800">
                    <span className="font-medium">Correct answer:</span> {rev.options[rev.correct_option_index]}
                  </p>
                )}
                <p className="mt-1.5 text-xs text-slate-500">{rev.explanation}</p>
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
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-blue-900" aria-hidden="true" />
          <h1 className="text-xl font-semibold text-slate-900">Initial Skill Assessment</h1>
        </div>
        <span className="text-xs font-medium text-slate-600">
          Question {currentIdx + 1} of {questions.length}
        </span>
      </div>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full bg-blue-700 transition-all"
          style={{ width: `${questions.length ? ((currentIdx + 1) / questions.length) * 100 : 0}%` }}
        />
      </div>

      {currentQuestion && (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
            Category: {currentQuestion.category}
          </span>
          <h2 className="mt-3 text-base font-semibold text-slate-900">{currentQuestion.prompt}</h2>

          <div className="mt-4 space-y-2.5" role="radiogroup" aria-label={currentQuestion.prompt}>
            {currentQuestion.options_json.map((opt, idx) => {
              const isSelected = selected[currentQuestion.id] === idx;
              return (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 text-sm transition-colors ${
                    isSelected
                      ? "border-blue-700 bg-blue-50 text-blue-950"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${currentQuestion.id}`}
                    checked={isSelected}
                    onChange={() => setSelected((prev) => ({ ...prev, [currentQuestion.id]: idx }))}
                    className="mt-0.5 h-4 w-4 text-blue-800"
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                disabled={selected[currentQuestion.id] === undefined}
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!allAnswered || submitting}
                onClick={handleSubmit}
                className="rounded-md bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {submitting ? "Scoring..." : "Submit Assessment"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
