import pytest
from httpx import AsyncClient


async def _register_and_header(client: AsyncClient, email: str) -> dict[str, str]:
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "full_name": "Test User",
            "job_role": "HCI Student",
            "tracking_consent": True,
        },
    )
    assert res.status_code == 201
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


@pytest.mark.asyncio
async def test_taskflow_projects_team_tasks_and_progress(client: AsyncClient) -> None:
    headers = await _register_and_header(client, "tf@example.com")

    # Create project
    proj_res = await client.post(
        "/api/v1/projects",
        headers=headers,
        json={"name": "HCI Prototype", "key": "HCI", "description": "Semester onboarding project"},
    )
    assert proj_res.status_code == 201
    proj = proj_res.json()
    assert proj["key"] == "HCI"
    assert proj["member_count"] == 1
    assert proj["progress_percent"] == 0

    # Add team member
    member_res = await client.post(
        f"/api/v1/projects/{proj['id']}/members",
        headers=headers,
        json={"display_name": "Sara Ali", "email": "sara@example.com", "member_role": "member"},
    )
    assert member_res.status_code == 201
    member_id = member_res.json()["id"]

    # Create 2 tasks and assign one
    t1 = await client.post(
        "/api/v1/tasks",
        headers=headers,
        json={
            "project_id": proj["id"],
            "title": "Design wireframes",
            "priority": "high",
            "assignee_id": member_id,
        },
    )
    assert t1.status_code == 201
    assert t1.json()["assignee_name"] == "Sara Ali"

    t2 = await client.post(
        "/api/v1/tasks",
        headers=headers,
        json={"project_id": proj["id"], "title": "Run usability test"},
    )
    assert t2.status_code == 201

    # Complete first task -> project progress becomes 50%
    upd = await client.patch(
        f"/api/v1/tasks/{t1.json()['id']}",
        headers=headers,
        json={"status": "done"},
    )
    assert upd.status_code == 200
    assert upd.json()["status"] == "done"

    proj_after = await client.get(f"/api/v1/projects/{proj['id']}", headers=headers)
    assert proj_after.status_code == 200
    assert proj_after.json()["progress_percent"] == 50

    # Notifications recorded
    notifs = await client.get("/api/v1/notifications", headers=headers)
    assert notifs.status_code == 200
    assert len(notifs.json()) >= 3


@pytest.mark.asyncio
async def test_assessment_skill_tutorials_and_events(client: AsyncClient) -> None:
    headers = await _register_and_header(client, "learn@example.com")

    q_res = await client.get("/api/v1/assessments/questions", headers=headers)
    assert q_res.status_code == 200
    questions = q_res.json()
    assert len(questions) == 6

    # Answer all with index 0 -> low score (Beginner)
    submit_res = await client.post(
        "/api/v1/assessments/submit",
        headers=headers,
        json={
            "answers": [
                {"question_id": q["id"], "selected_option_index": 0, "time_spent_ms": 1500}
                for q in questions
            ]
        },
    )
    assert submit_res.status_code == 201
    result = submit_res.json()
    assert result["assigned_level"] == "beginner"
    assert len(result["reviews"]) == 6

    # Skill profile initialized with history
    skill_res = await client.get("/api/v1/skills/me", headers=headers)
    assert skill_res.status_code == 200
    assert skill_res.json()["current_level"] == "beginner"
    assert len(skill_res.json()["history"]) >= 1

    # Contextual tutorials match beginner level
    tut_res = await client.get("/api/v1/tutorials/contextual?feature_key=projects", headers=headers)
    assert tut_res.status_code == 200
    tuts = tut_res.json()
    assert len(tuts) >= 1
    assert tuts[0]["target_level"] == "beginner"

    # Update tutorial progress
    prog_res = await client.post(
        f"/api/v1/tutorials/{tuts[0]['id']}/progress",
        headers=headers,
        json={"status": "completed", "current_step": len(tuts[0]["steps"])},
    )
    assert prog_res.status_code == 200
    assert prog_res.json()["status"] == "completed"

    # Behaviour tracking event
    ev_res = await client.post(
        "/api/v1/events",
        headers=headers,
        json={"event_type": "page_visit", "page_path": "/projects", "feature_key": "projects"},
    )
    assert ev_res.status_code == 201


@pytest.mark.asyncio
async def test_public_contact_form(client: AsyncClient) -> None:
    res = await client.post(
        "/api/v1/contact",
        json={
            "name": "Usman Raza",
            "email": "usman@university.edu",
            "subject": "HCI Study Participation",
            "category": "hci_study",
            "message": "I would like to participate in the SkillGuide AI usability evaluation.",
        },
    )
    assert res.status_code == 201
    assert res.json()["id"]
