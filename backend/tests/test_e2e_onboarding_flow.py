import pytest
from httpx import AsyncClient
from sqlalchemy.orm import Session

from app.models.user import User
from app.services import ai_service


@pytest.mark.asyncio
async def test_full_end_to_end_onboarding_lifecycle(
    client: AsyncClient,
    db_session: Session,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """
    End-to-end verification:
    Register -> Initial Assessment -> Contextual Tutorials -> TaskFlow Project/Team/Tasks
    -> Behaviour Tracking -> Dynamic Skill Upgrade -> AI Fallback Help -> SUS Feedback -> Analytics.
    """
    monkeypatch.setattr(ai_service, "get_configured_provider", lambda: None)

    # 1. Register
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "e2e_student@university.edu",
            "password": "StrongPassword123!",
            "full_name": "E2E Learner",
            "job_role": "HCI Participant",
            "tracking_consent": True,
        },
    )
    assert reg.status_code == 201
    user_id = reg.json()["user"]["id"]
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    # 2. Initial Assessment -> low score -> Beginner
    qs = (await client.get("/api/v1/assessments/questions", headers=headers)).json()
    assert len(qs) == 6
    assess = await client.post(
        "/api/v1/assessments/submit",
        headers=headers,
        json={"answers": [{"question_id": q["id"], "selected_option_index": 3, "time_spent_ms": 2000} for q in qs]},
    )
    assert assess.status_code == 201
    assert assess.json()["assigned_level"] == "beginner"

    # 3. Fetch Beginner contextual tutorial for projects and complete it
    tuts = (await client.get("/api/v1/tutorials/contextual?feature_key=projects", headers=headers)).json()
    assert len(tuts) >= 1
    assert tuts[0]["target_level"] == "beginner"
    prog = await client.post(
        f"/api/v1/tutorials/{tuts[0]['id']}/progress",
        headers=headers,
        json={"status": "completed", "current_step": len(tuts[0]["steps"])},
    )
    assert prog.status_code == 200

    # 4. TaskFlow: create project, add teammate, create & assign task, mark Done
    proj = (
        await client.post(
            "/api/v1/projects",
            headers=headers,
            json={"name": "E2E Workspace", "key": "E2E", "description": "Full lifecycle test"},
        )
    ).json()
    member = (
        await client.post(
            f"/api/v1/projects/{proj['id']}/members",
            headers=headers,
            json={"display_name": "Zainab Noor", "email": "zainab@university.edu", "member_role": "member"},
        )
    ).json()
    task = (
        await client.post(
            "/api/v1/tasks",
            headers=headers,
            json={
                "project_id": proj["id"],
                "title": "Complete onboarding walkthrough",
                "priority": "high",
                "assignee_id": member["id"],
            },
        )
    ).json()
    done = await client.patch(f"/api/v1/tasks/{task['id']}", headers=headers, json={"status": "done"})
    assert done.status_code == 200

    # 5. Record 4 fast task completions (+ 1 tutorial_complete = 5 samples) -> upgrades to Intermediate
    for _ in range(4):
        ev = await client.post(
            "/api/v1/events",
            headers=headers,
            json={
                "event_type": "task_complete",
                "page_path": "/tasks",
                "feature_key": "tasks",
                "duration_ms": 3500,
            },
        )
        assert ev.status_code == 201

    skill = (await client.get("/api/v1/skills/me", headers=headers)).json()
    assert skill["sample_count"] >= 5
    assert skill["current_level"] == "intermediate"

    # 6. Contextual tutorials now adapt to Intermediate level
    tuts_after = (await client.get("/api/v1/tutorials/contextual?feature_key=tasks", headers=headers)).json()
    assert tuts_after[0]["target_level"] == "intermediate"

    # 7. Request contextual explanation (offline deterministic fallback)
    explain = await client.post(
        "/api/v1/ai/explain",
        headers=headers,
        json={"feature_key": "tasks", "page_path": "/tasks", "user_question": "How do filters work?"},
    )
    assert explain.status_code == 200
    assert explain.json()["skill_level"] == "intermediate"

    # 8. Submit SUS feedback
    fb = await client.post(
        "/api/v1/feedback",
        headers=headers,
        json={
            "context_page": "/analytics",
            "rating": 5,
            "category": "sus",
            "comment": "Adaptive tutorials felt helpful and non-intrusive.",
            "sus_scores": [5, 2, 5, 1, 4, 2, 5, 1, 4, 2],
        },
    )
    assert fb.status_code == 201
    assert fb.json()["sus_score"] == 87.5

    # 9. Verify User Analytics reflects real progression & earned milestones
    an = (await client.get("/api/v1/analytics/me", headers=headers)).json()
    assert an["current_level"] == "intermediate"
    assert an["tutorials_completed"] >= 1
    earned_keys = {a["key"] for a in an["achievements"] if a["earned"]}
    assert {"assessment_done", "first_project", "first_task_done", "first_tutorial", "level_up"}.issubset(earned_keys)

    # 10. Promote to admin and verify Admin Cohort Analytics aggregates real SUS & user counts
    db_user = db_session.get(User, user_id)
    assert db_user is not None
    db_user.role = "admin"
    db_session.commit()

    admin_an = (await client.get("/api/v1/analytics/admin", headers=headers)).json()
    assert admin_an["total_users"] >= 1
    assert admin_an["avg_sus_score"] == 87.5
