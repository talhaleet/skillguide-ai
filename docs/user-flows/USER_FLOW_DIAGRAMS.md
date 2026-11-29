# User Flow Diagrams

All user flows below map directly to the implemented React routes and FastAPI endpoints.

## 1. End-to-End Onboarding & Workspace Flow

```mermaid
flowchart TD
    Start(["User Visits SkillGuide AI"]) --> AuthCheck{"Authenticated?"}
    AuthCheck -- "No" --> LoginReg["Login / Register / Forgot Password"]
    LoginReg --> Privacy["Review Tracking Privacy Notice"]
    Privacy --> AssessCheck{"Assessment Completed?"}
    AuthCheck -- "Yes" --> AssessCheck

    AssessCheck -- "No" --> Quiz["Initial Skill Assessment Quiz"]
    Quiz --> QuizResult["Score Breakdown & Initial Tier\n(Beginner / Intermediate / Expert)"]
    QuizResult --> Workspace["Enter TaskFlow Workspace (/dashboard)"]
    AssessCheck -- "Yes" --> Workspace

    Workspace --> RouteNav["Navigate: Projects | Tasks | Team | Notifications | Settings | Analytics"]
    RouteNav --> Assistant["Contextual Side Panel\n(Adapts to Route + Skill Level)"]
    RouteNav --> Track["Behaviour Event Logger\n(POST /api/v1/events)"]
    Track --> SkillEval["Deterministic Skill Engine\n(>= 5 samples + hysteresis)"]
    SkillEval -- "Level Changed" --> ExplainBanner["Show Explainable Skill Change Notice\n+ Log skill_history"]
    ExplainBanner --> Assistant
```

## 2. Contextual Tutorial & Manual Help Flow

```mermaid
flowchart LR
    OpenRoute["User Opens TaskFlow Page"] --> FetchCtx["GET /tutorials/contextual?feature=..."]
    FetchCtx --> TierCheck{"User Skill Level"}
    TierCheck -- "Beginner" --> FullGuide["Expanded Side Panel:\nStep-by-Step Walkthrough"]
    TierCheck -- "Intermediate" --> ConciseGuide["Compact Side Panel:\nConcise Tips & Shortcuts"]
    TierCheck -- "Expert" --> Collapsed["Collapsed Trigger:\nOn-Demand Help Only"]

    FullGuide & ConciseGuide --> UserAct{"User Control"}
    UserAct -- "Next / Complete" --> SaveProg["POST /tutorials/:id/progress"]
    UserAct -- "Skip" --> LogSkip["Log tutorial_skip & Advance"]
    UserAct -- "Dismiss" --> HidePanel["Hide Panel (Show Again in Header)"]
    UserAct -- "Ask Help" --> AIHelp["POST /ai/explain\n(Groq/Gemini/Ollama or Fallback)"]
    Collapsed -- "Click Help" --> AIHelp
```
