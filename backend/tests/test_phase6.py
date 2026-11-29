import pytest
from httpx import AsyncClient
from sqlalchemy.orm import Session

from app.models.user import User


async def _register(client: AsyncClient, email: str) -> tuple[dict[str, str], str]:
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "full_name": "Analytics User",
            "tracking_consent": True,
        },
    )
    assert res.status_code == 201
    data = res.json()
    return {"Authorization": f"Bearer {data['access_token']}"}, data["user"]["id"]


@pytest.mark.asyncio
async def test_user_analytics_and_sus_feedback(client: AsyncClient) -> None:
    headers, _ = await _register(client, "user_analytics@example.com")

    # Create project and track an event
    await client.post(
        "/api/v1/projects",
        headers=headers,
        json={"name": "Analytics Demo", "key": "ANL", "description": "Real DB metrics"},
    )
    await client.post(
        "/api/v1/events",
        headers=headers,
        json={"event_type": "page_visit", "page_path": "/projects", "feature_key": "projects"},
    )

    an_res = await client.get("/api/v1/analytics/me", headers=headers)
    assert an_res.status_code == 200
    body = an_res.json()
    assert body["total_events_count"] >= 1
    assert any(a["key"] == "first_project" and a["earned"] for a in body["achievements"])

    # Submit SUS feedback (perfect alternating 5,1,5,1... => 100.0)
    fb_res = await client.post(
        "/api/v1/feedback",
        headers=headers,
        json={
            "context_page": "/projects",
            "rating": 5,
            "category": "sus",
            "comment": "Very clear onboarding.",
            "sus_scores": [5, 1, 5, 1, 5, 1, 5, 1, 5, 1],
        },
    )
    assert fb_res.status_code == 201
    assert fb_res.json()["sus_score"] == 100.0


@pytest.mark.asyncio
async def test_admin_analytics_rbac_and_cohort_metrics(client: AsyncClient, db_session: Session) -> None:
    headers, user_id = await _register(client, "admin_test@example.com")

    # Regular user gets 403
    forbidden = await client.get("/api/v1/analytics/admin", headers=headers)
    assert forbidden.status_code == 403

    # Promote user to admin in DB
    user = db_session.get(User, user_id)
    assert user is not None
    user.role = "admin"
    db_session.commit()

    admin_res = await client.get("/api/v1/analytics/admin", headers=headers)
    assert admin_res.status_code == 200
    data = admin_res.json()
    assert data["total_users"] >= 1
    assert len(data["skill_distribution"]) == 3
