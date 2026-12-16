import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  Send,
  Settings,
  SkipForward,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { onboardingService } from "../services/onboardingService";
import type { AIExplainResponse, SkillProfile, TutorialItem } from "../types/taskflow";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/team", label: "Team", icon: Users },
  { to: "/assessment", label: "Skill Check", icon: ClipboardCheck },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

function routeToFeatureKey(pathname: string): string {
  if (pathname.startsWith("/projects")) return "projects";
  if (pathname.startsWith("/tasks")) return "tasks";
  if (pathname.startsWith("/team")) return "team";
  if (pathname.startsWith("/settings")) return "settings";
  if (pathname.startsWith("/assessment")) return "assessment";
  if (pathname.startsWith("/analytics")) return "analytics";
  if (pathname.startsWith("/notifications")) return "notifications";
  return "dashboard";
}

export function WorkspaceLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(user?.profile.assistant_visible ?? true);
  const [skill, setSkill] = useState<SkillProfile | null>(null);
  const [tutorials, setTutorials] = useState<TutorialItem[]>([]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const [question, setQuestion] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIExplainResponse | null>(null);
  const [dismissedBannerId, setDismissedBannerId] = useState<string | null>(null);

  const featureKey = routeToFeatureKey(location.pathname);

  useEffect(() => {
    void onboardingService.trackEvent({
      event_type: "page_visit",
      page_path: location.pathname,
      feature_key: featureKey,
    });

    async function loadContext() {
      try {
        const [skillRes, tutRes] = await Promise.all([
          onboardingService.getSkillProfile(),
          onboardingService.getContextualTutorials(featureKey),
        ]);
        setSkill(skillRes);
        setTutorials(tutRes);
        setActiveStepIdx(0);
        setAiResult(null);
      } catch {
        // Keep workspace usable even if contextual fetch fails
      }
    }
    void loadContext();
  }, [location.pathname, featureKey]);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  const activeTutorial = tutorials[0] ?? null;
  const activeStep = activeTutorial?.steps[activeStepIdx] ?? null;

  const latestTransition =
    skill?.history.find((h) => h.previous_level && h.previous_level !== h.new_level) ?? null;
  const showTransitionBanner =
    latestTransition !== null && latestTransition.id !== dismissedBannerId;

  async function updateTutorial(status: TutorialItem["status"], stepNum: number) {
    if (!activeTutorial) return;
    const updated = await onboardingService.updateTutorialProgress(activeTutorial.id, {
      status,
      current_step: stepNum,
    });
    setTutorials((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function handleAskExplanation(customQuestion?: string) {
    setAssistantOpen(true);
    setAiLoading(true);
    void onboardingService.trackEvent({
      event_type: "help_request",
      page_path: location.pathname,
      feature_key: featureKey,
    });
    try {
      const res = await onboardingService.explainContext({
        feature_key: featureKey,
        page_path: location.pathname,
        user_question: customQuestion ?? question,
      });
      setAiResult(res);
      if (!customQuestion) setQuestion("");
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-stone-50 text-zinc-900">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-20 bg-zinc-900/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-stone-200/80 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-15 items-center justify-between border-b border-stone-200/80 px-4">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-bold tracking-tight text-zinc-900">TaskFlow</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-stone-100 lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-teal-50 text-teal-800"
                    : "text-zinc-600 hover:bg-stone-100 hover:text-zinc-900"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-stone-200/80 p-3">
          <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-stone-50 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-zinc-900">{user?.profile.full_name}</p>
              <p className="truncate text-[11px] text-zinc-500">{user?.email}</p>
            </div>
            <span className="shrink-0 rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-teal-800">
              {skill?.current_level ?? "beginner"}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-stone-100 hover:text-zinc-900"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-15 items-center justify-between border-b border-stone-200/80 bg-white/90 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-1.5 text-zinc-600 hover:bg-stone-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-semibold capitalize tracking-wide text-zinc-500">
              {featureKey}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleAskExplanation("")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-stone-50"
            >
              <HelpCircle className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              <span className="hidden sm:inline">Explain</span>
            </button>
            <button
              type="button"
              onClick={() => setAssistantOpen((prev) => !prev)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                assistantOpen
                  ? "bg-teal-50 text-teal-800 hover:bg-teal-100"
                  : "bg-stone-100 text-zinc-700 hover:bg-stone-200"
              }`}
            >
              {assistantOpen ? "Hide Guide" : "Guide"}
            </button>
          </div>
        </header>

        {showTransitionBanner && latestTransition && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 border-b border-teal-200 bg-teal-50 px-4 py-2 text-xs text-teal-900 lg:px-6"
          >
            <span>
              <strong>Level updated:</strong> {latestTransition.reason}
            </span>
            <button
              type="button"
              onClick={() => setDismissedBannerId(latestTransition.id)}
              className="rounded p-1 text-teal-800 hover:bg-teal-100"
              aria-label="Dismiss notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>

          {/* Contextual Guide Panel — docked on xl+, slide-over on smaller screens */}
          {assistantOpen && (
            <>
              <div
                className="fixed inset-0 z-20 bg-zinc-900/20 xl:hidden"
                onClick={() => setAssistantOpen(false)}
                aria-hidden="true"
              />
              <aside
                aria-label="SkillGuide Assistant"
                className="fixed inset-y-0 right-0 z-30 flex w-80 max-w-[90vw] shrink-0 flex-col border-l border-stone-200/80 bg-white p-4 shadow-lg xl:static xl:z-auto xl:shadow-none"
              >
                <div className="flex items-center justify-between border-b border-stone-200/80 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-900">Quick Guide</h2>
                    <p className="text-xs capitalize text-zinc-500">
                      {skill?.current_level ?? "beginner"} · {Math.round(skill?.composite_score ?? 0)}/100
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAssistantOpen(false);
                      if (activeTutorial) void updateTutorial("dismissed", activeStepIdx + 1);
                    }}
                    className="rounded-lg p-1 text-zinc-400 hover:bg-stone-100 hover:text-zinc-600"
                    aria-label="Close guide"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex-1 space-y-4 overflow-y-auto">
                  {activeTutorial ? (
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs font-semibold text-zinc-900">{activeTutorial.title}</h3>
                        {activeTutorial.status === "completed" && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" aria-label="Completed" />
                        )}
                      </div>

                      {activeTutorial.status === "completed" || activeTutorial.status === "skipped" ? (
                        <div className="rounded-xl bg-stone-50 p-3 text-xs text-zinc-600">
                          <p className="font-medium text-zinc-900">
                            {activeTutorial.status === "completed" ? "Guide completed" : "Guide skipped"}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveStepIdx(0);
                              void updateTutorial("in_progress", 1);
                            }}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
                          >
                            <RotateCcw className="h-3 w-3" /> Restart
                          </button>
                        </div>
                      ) : (
                        activeStep && (
                          <div className="rounded-xl bg-stone-50 p-3.5">
                            <p className="text-[11px] font-medium text-zinc-500">
                              Step {activeStepIdx + 1} of {activeTutorial.steps.length}
                            </p>
                            <p className="mt-1.5 text-xs font-semibold text-zinc-900">{activeStep.title}</p>
                            <p className="mt-1 text-xs leading-relaxed text-zinc-600">{activeStep.explanation}</p>
                            {activeStep.expected_action && (
                              <p className="mt-2.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-medium text-teal-800">
                                Try: {activeStep.expected_action}
                              </p>
                            )}

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone-200/80 pt-2.5">
                              <button
                                type="button"
                                disabled={activeStepIdx === 0}
                                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 disabled:opacity-40"
                              >
                                <ChevronLeft className="h-3 w-3" /> Prev
                              </button>

                              {activeStepIdx < activeTutorial.steps.length - 1 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = activeStepIdx + 1;
                                    setActiveStepIdx(next);
                                    void updateTutorial("in_progress", next + 1);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-teal-800"
                                >
                                  Next <ChevronRight className="h-3 w-3" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => void updateTutorial("completed", activeTutorial.steps.length)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-teal-800"
                                >
                                  <CheckCircle2 className="h-3 w-3" /> Done
                                </button>
                              )}
                            </div>

                            <div className="mt-2 flex justify-end">
                              <button
                                type="button"
                                onClick={() => void updateTutorial("skipped", activeStepIdx + 1)}
                                className="inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-800"
                              >
                                <SkipForward className="h-3 w-3" /> Skip
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">No guide for this page.</p>
                  )}

                  {aiLoading && (
                    <div className="rounded-xl bg-stone-50 p-3 text-xs text-zinc-600" role="status">
                      Preparing help...
                    </div>
                  )}

                  {aiResult && !aiLoading && (
                    <div className="rounded-xl bg-teal-50/70 p-3.5 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-teal-950">
                        <Sparkles className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                        {aiResult.explanation.headline}
                      </span>
                      <p className="mt-1.5 leading-relaxed text-zinc-700">{aiResult.explanation.summary}</p>
                      <ol className="mt-2 list-decimal space-y-1 pl-4 text-zinc-700">
                        {aiResult.explanation.steps.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ol>
                      {aiResult.explanation.pro_tip && (
                        <p className="mt-2 border-t border-teal-200/70 pt-2 text-[11px] text-teal-900">
                          <strong>Tip:</strong> {aiResult.explanation.pro_tip}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAskExplanation();
                  }}
                  className="mt-3 border-t border-stone-200/80 pt-3"
                >
                  <label htmlFor="ask-guide" className="sr-only">
                    Ask a question
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="ask-guide"
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Ask a question..."
                      className="min-w-0 flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={aiLoading}
                      aria-label="Send question"
                      className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-white hover:bg-teal-800 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              </aside>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
