from fastapi import APIRouter

from app.api.v1 import ai, auth, onboarding, taskflow, users

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(taskflow.router)
api_router.include_router(onboarding.router)
api_router.include_router(ai.router)
