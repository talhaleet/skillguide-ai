import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_register_login_me_and_profile_update(client: AsyncClient) -> None:
    register_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "alice@example.com",
            "password": "StrongPassword123!",
            "full_name": "Alice Khan",
            "job_role": "Product Student",
            "tracking_consent": True,
        },
    )
    assert register_res.status_code == 201
    data = register_res.json()
    assert data["access_token"]
    assert data["refresh_token"]
    assert data["user"]["email"] == "alice@example.com"
    assert data["user"]["profile"]["full_name"] == "Alice Khan"

    # Duplicate email returns 409
    dup_res = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "alice@example.com",
            "password": "StrongPassword123!",
            "full_name": "Alice Duplicate",
        },
    )
    assert dup_res.status_code == 409

    # Login
    login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": "alice@example.com", "password": "StrongPassword123!"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    # Protected /users/me
    me_res = await client.get("/api/v1/users/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "alice@example.com"

    # Update profile
    patch_res = await client.patch(
        "/api/v1/users/me",
        headers={"Authorization": f"Bearer {token}"},
        json={"job_role": "UX Researcher", "assistant_visible": False},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["profile"]["job_role"] == "UX Researcher"
    assert patch_res.json()["profile"]["assistant_visible"] is False


@pytest.mark.asyncio
async def test_protected_route_requires_auth(client: AsyncClient) -> None:
    res = await client.get("/api/v1/users/me")
    assert res.status_code == 401


@pytest.mark.asyncio
async def test_forgot_and_reset_password_flow(client: AsyncClient) -> None:
    await client.post(
        "/api/v1/auth/register",
        json={
            "email": "bob@example.com",
            "password": "OldPassword123!",
            "full_name": "Bob Tariq",
        },
    )

    forgot_res = await client.post("/api/v1/auth/forgot-password", json={"email": "bob@example.com"})
    assert forgot_res.status_code == 200
    dev_token = forgot_res.json().get("dev_reset_token")
    assert dev_token

    reset_res = await client.post(
        "/api/v1/auth/reset-password",
        json={"token": dev_token, "new_password": "NewPassword456!"},
    )
    assert reset_res.status_code == 200

    # Old password fails
    bad_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "OldPassword123!"},
    )
    assert bad_login.status_code == 401

    # New password succeeds
    good_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "bob@example.com", "password": "NewPassword456!"},
    )
    assert good_login.status_code == 200
