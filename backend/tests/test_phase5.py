import pytest
from httpx import AsyncClient

from app.services import ai_service


async def _register_header(client: AsyncClient, email: str) -> dict[str, str]:
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "full_name": "Adaptive Learner",
            "tracking_consent": True,
        },
    )
    assert res.status_code == 201
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


@pytest.mark.asyncio
async def test_dynamic_skill_engine_respects_min_samples_then_upgrades(client: AsyncClient) -> None:
    headers = await _register_header(client, "adaptive@example.com")

    # Initial assessment with 0 correct -> Beginner (0%)
    qs = (await client.get("/api/v1/assessments/questions", headers=headers)).json()
    await client.post(
        "/api/v1/assessments/submit",
        headers=headers,
        json={"answers": [{"question_id": q["id"], "selected_option_index": 3, "time_spent_ms": 1200} for q in qs]},
    )

    # 3 fast task completions (< 5 minimum sample guardrail) -> MUST remain Beginner
    for _ in range(3):
        ev = await client.post(
            "/api/v1/events",
            headers=headers,
            json={
                "event_type": "task_complete",
                "page_path": "/tasks",
                "feature_key": "tasks",
                "duration_ms": 4000,
            },
        )
        assert ev.status_code == 201

    skill_mid = (await client.get("/api/v1/skills/me", headers=headers)).json()
    assert skill_mid["sample_count"] == 3
    assert skill_mid["current_level"] == "beginner"

    # 2 more fast task completions (total 5 >= min_samples) -> composite ~65 -> upgrades to Intermediate
    for _ in range(2):
        await client.post(
            "/api/v1/events",
            headers=headers,
            json={
                "event_type": "task_complete",
                "page_path": "/tasks",
                "feature_key": "tasks",
                "duration_ms": 4000,
            },
        )

    skill_after = (await client.get("/api/v1/skills/me", headers=headers)).json()
    assert skill_after["sample_count"] == 5
    assert skill_after["current_level"] == "intermediate"
    assert skill_after["composite_score"] >= 50.0
    assert len(skill_after["history"]) >= 2
    assert "upgraded" in skill_after["history"][0]["reason"].lower()


@pytest.mark.asyncio
async def test_ai_explain_uses_deterministic_fallback_when_provider_unavailable(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    headers = await _register_header(client, "aiuser@example.com")
    # Force no external LLM provider during test so we test offline determinism
    monkeypatch.setattr(ai_service, "get_configured_provider", lambda: None)

    res = await client.post(
        "/api/v1/ai/explain",
        headers=headers,
        json={
            "feature_key": "tasks",
            "page_path": "/tasks",
            "user_question": "How do I assign a task to a teammate?",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["provider"] == "fallback"
    assert body["fallback_used"] is True
    assert body["explanation"]["headline"]
    assert len(body["explanation"]["steps"]) >= 1
    assert "assign a task" in body["explanation"]["summary"].lower()
