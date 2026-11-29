# State Transition Networks (STNs)

## 1. Overall User Onboarding Lifecycle STN

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    Unauthenticated --> Registered : register_success
    Unauthenticated --> WorkspaceActive : login_success [assessment_done]
    Unauthenticated --> AssessmentPending : login_success [!assessment_done]
    Registered --> AssessmentPending : accept_privacy_notice
    AssessmentPending --> AssessmentReview : submit_quiz
    AssessmentReview --> WorkspaceActive : continue_to_taskflow
    WorkspaceActive --> Unauthenticated : logout / token_expired
```

## 2. Adaptive Onboarding Side Panel STN

```mermaid
stateDiagram-v2
    [*] --> Collapsed : skill == Expert
    [*] --> Expanded : skill == Beginner || Intermediate

    Expanded --> TutorialActive : start_or_resume_tutorial
    Expanded --> HelpRequested : click_manual_help
    Expanded --> Dismissed : click_dismiss

    TutorialActive --> TutorialActive : next_step / prev_step
    TutorialActive --> Expanded : complete_tutorial / skip_tutorial
    TutorialActive --> Dismissed : click_dismiss

    HelpRequested --> Expanded : close_help / response_read
    Collapsed --> Expanded : click_show_guidance
    Dismissed --> Expanded : click_show_again
```

## 3. Dynamic Skill Classification STN

```mermaid
stateDiagram-v2
    [*] --> Beginner : initial_quiz < 40%
    [*] --> Intermediate : 40% <= initial_quiz < 75%
    [*] --> Expert : initial_quiz >= 75%

    Beginner --> Intermediate : samples >= 5 && score >= 43
    Intermediate --> Beginner : samples >= 5 && score <= 37
    Intermediate --> Expert : samples >= 5 && score >= 78
    Expert --> Intermediate : samples >= 5 && score <= 72
```
*(3-point hysteresis around 40 and 75 prevents oscillation from single actions; all thresholds are configurable via `system_settings`.)*

## 4. TaskFlow Task Lifecycle STN

```mermaid
stateDiagram-v2
    [*] --> Todo : create_task
    Todo --> InProgress : start_task
    InProgress --> Review : submit_for_review
    InProgress --> Todo : move_back_to_todo
    Review --> Done : approve_complete
    Review --> InProgress : request_changes
    Done --> InProgress : reopen_task
```
