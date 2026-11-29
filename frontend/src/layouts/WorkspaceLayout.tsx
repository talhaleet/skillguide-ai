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

  // AI / Fallback contextual help state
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
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Left Sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-900 text-white">
              <Compass className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold text-slate-900">TaskFlow</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation menu"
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
                `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-50 text-blue-900"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="mb-2 rounded-md bg-slate-50 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-xs font-semibold text-slate-900">{user?.profile.full_name}</p>
              <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold capitalize text-blue-900">
                {skill?.current_level ?? "beginner"}
              </span>
            </div>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              SkillGuide AI · {featureKey}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleAskExplanation("")}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <HelpCircle className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              Explain Page
            </button>
            <button
              type="button"
              onClick={() => setAssistantOpen((prev) => !prev)}
              className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
              {assistantOpen ? "Hide Guide" : "Show Guide"}
            </button>
          </div>
        </header>

        {showTransitionBanner && latestTransition && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 border-b border-green-200 bg-green-50 px-4 py-2.5 text-xs text-green-900 lg:px-6"
          >
            <span>
              <strong>Skill level updated:</strong> {latestTransition.reason}
            </span>
            <button
              type="button"
              onClick={() => setDismissedBannerId(latestTransition.id)}
              className="rounded p-1 text-green-800 hover:bg-green-100"
              aria-label="Dismiss skill update notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 p-4 lg:p-6">
            <Outlet />
          </main>

          {/* Contextual Adaptive Onboarding Side Panel */}
          {assistantOpen && (
            <aside
              aria-label="SkillGuide AI Onboarding Assistant"
              className="hidden w-80 shrink-0 flex-col border-l border-slate-200 bg-white p-4 xl:flex"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">SkillGuide Assistant</h2>
                  <p className="text-xs capitalize text-slate-500">
                    {skill?.current_level ?? "beginner"} · Score {Math.round(skill?.composite_score ?? 0)}/100
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAssistantOpen(false);
                    if (activeTutorial) void updateTutorial("dismissed", activeStepIdx + 1);
                  }}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Dismiss assistant panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Contextual Tutorial Walkthrough */}
              <div className="mt-4 flex-1 space-y-4 overflow-y-auto">
                {activeTutorial ? (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-xs font-semibold text-slate-900">{activeTutorial.title}</h3>
                        <p className="mt-0.5 text-[11px] text-slate-500">{activeTutorial.description}</p>
                      </div>
                      {activeTutorial.status === "completed" && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" aria-label="Completed" />
                      )}
                    </div>

                    {activeTutorial.status === "completed" || activeTutorial.status === "skipped" ? (
                      <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                        <p className="font-medium text-slate-900">
                          {activeTutorial.status === "completed" ? "Guide completed" : "Guide skipped"}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveStepIdx(0);
                            void updateTutorial("in_progress", 1);
                          }}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" /> Show again
                        </button>
                      </div>
                    ) : (
                      activeStep && (
                        <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
                          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span>
                              Step {activeStepIdx + 1} of {activeTutorial.steps.length}
                            </span>
                            <span className="capitalize">{activeTutorial.format}</span>
                          </div>
                          <p className="mt-2 text-xs font-semibold text-slate-900">{activeStep.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">{activeStep.explanation}</p>
                          {activeStep.expected_action && (
                            <p className="mt-2 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-blue-900">
                              Try: {activeStep.expected_action}
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200 pt-2">
                            <button
                              type="button"
                              disabled={activeStepIdx === 0}
                              onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                              className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 disabled:opacity-40"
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
                                className="inline-flex items-center gap-1 rounded bg-blue-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-800"
                              >
                                Next <ChevronRight className="h-3 w-3" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void updateTutorial("completed", activeTutorial.steps.length)}
                                className="inline-flex items-center gap-1 rounded bg-green-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-green-800"
                              >
                                <CheckCircle2 className="h-3 w-3" /> Complete
                              </button>
                            )}
                          </div>

                          <div className="mt-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => void updateTutorial("skipped", activeStepIdx + 1)}
                              className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800"
                            >
                              <SkipForward className="h-3 w-3" /> Skip guide
                            </button>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No walkthrough configured for this page.</p>
                )}

                {/* AI / Deterministic Contextual Explanation Result */}
                {aiLoading && (
                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600" role="status">
                    Generating tailored explanation...
                  </div>
                )}

                {aiResult && !aiLoading && (
                  <div className="rounded-md border border-blue-200 bg-blue-50/70 p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-semibold text-blue-950">
                        <Sparkles className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                        {aiResult.explanation.headline}
                      </span>
                      <span className="shrink-0 rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-600 border border-blue-100">
                        {aiResult.fallback_used ? "Built-in" : `AI · ${aiResult.provider}`}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-slate-700">{aiResult.explanation.summary}</p>
                    <ol className="mt-2 list-decimal space-y-1 pl-4 text-slate-700">
                      {aiResult.explanation.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                    <p className="mt-2 border-t border-blue-200/70 pt-2 text-[11px] text-blue-900">
                      <strong>Tip:</strong> {aiResult.explanation.pro_tip}
                    </p>
                    {aiResult.explanation.shortcut && (
                      <p className="mt-1 font-mono text-[11px] text-slate-600">
                        Shortcut: {aiResult.explanation.shortcut}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Manual Ask Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleAskExplanation();
                }}
                className="mt-3 border-t border-slate-200 pt-3"
              >
                <label htmlFor="ask-guide" className="block text-[11px] font-medium text-slate-600">
                  Ask about this page
                </label>
                <div className="mt-1.5 flex gap-1.5">
                  <input
                    id="ask-guide"
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={`Ask about ${featureKey}...`}
                    className="min-w-0 flex-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={aiLoading}
                    aria-label="Ask SkillGuide"
                    className="rounded-md bg-blue-900 px-2.5 py-1.5 text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
