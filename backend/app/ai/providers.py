import json
from abc import ABC, abstractmethod

import httpx

from app.core.config import settings
from app.schemas.ai import AIExplanationPayload

SYSTEM_PROMPT = (
    "You are SkillGuide AI, an onboarding assistant inside TaskFlow (a project-management app with "
    "Dashboard, Projects, Tasks, Team Members, Notifications, Analytics, and Settings). "
    "Adapt your tone and detail strictly to the user's skill_level: "
    "beginner = plain language & step-by-step; intermediate = concise workflow tips & shortcuts; "
    "expert = brief power-user note only. "
    "Never invent features that do not exist in TaskFlow. "
    "Return ONLY valid JSON matching keys: headline (string), summary (string), "
    "steps (array of 1-4 short strings), pro_tip (string), shortcut (string or null)."
)


class BaseAIProvider(ABC):
    name: str = "base"

    @abstractmethod
    def generate(self, context: dict) -> AIExplanationPayload:
        raise NotImplementedError


class DeterministicFallbackProvider(BaseAIProvider):
    name = "fallback"

    CATALOG: dict[tuple[str, str], dict] = {
        ("projects", "beginner"): {
            "headline": "Creating and Tracking Projects in TaskFlow",
            "summary": "Projects group your related tasks, team members, and automatic completion progress in one place.",
            "steps": [
                "Click 'New Project' in the top-right corner.",
                "Enter a clear Project Name and a short 2–6 letter Key (like 'HCI').",
                "Add a one-sentence description and click 'Create Project'.",
                "Click 'View tasks' on the project card to start adding tasks.",
            ],
            "pro_tip": "Your project's progress bar updates automatically whenever a task is marked Done.",
            "shortcut": None,
        },
        ("projects", "intermediate"): {
            "headline": "Managing Project Lifecycles Efficiently",
            "summary": "Keep multiple workstreams organized using short keys and inline status transitions.",
            "steps": [
                "Use 3–4 letter uppercase keys for fast scanning across task lists.",
                "Switch project statuses (Active, Completed, Archived) inline on each card.",
                "Click 'View tasks' to jump directly into a pre-filtered task list.",
            ],
            "pro_tip": "Archiving completed projects keeps your active dashboard focused.",
            "shortcut": "Use the Project filter dropdown on Tasks to switch contexts fast.",
        },
        ("projects", "expert"): {
            "headline": "Project Controls Reference",
            "summary": "Direct inline status switching and cascading task/member management.",
            "steps": [
                "Project cards compute completion % live from Done/Total tasks.",
                "Deleting a project cascades cleanly to child tasks and memberships.",
            ],
            "pro_tip": "Keep active projects lean by archiving finished milestones.",
            "shortcut": "Filter tasks directly via /tasks?project=<id>.",
        },
        ("tasks", "beginner"): {
            "headline": "Step-by-Step Task Management",
            "summary": "Tasks break a project into clear, assignable pieces of work that move from Todo to Done.",
            "steps": [
                "Click 'New Task' and pick the project it belongs to.",
                "Write a clear action-oriented title (e.g., 'Review survey draft').",
                "Select an Assignee so everyone knows who owns the task.",
                "Update the Status dropdown as you progress: Todo -> In Progress -> Review -> Done.",
            ],
            "pro_tip": "If the Assignee list only shows you, add teammates on the Team page first.",
            "shortcut": None,
        },
        ("tasks", "intermediate"): {
            "headline": "Fast Task Triage & Inline Updates",
            "summary": "Combine project and status filters with zero-modal inline updates.",
            "steps": [
                "Filter by Project and Status to isolate In Progress or Review bottlenecks.",
                "Reassign owners or advance statuses directly from the table row.",
            ],
            "pro_tip": "Reassigning or completing a task automatically logs a workspace notification.",
            "shortcut": "Use Status = Review to quickly clear team handoffs.",
        },
        ("tasks", "expert"): {
            "headline": "Inline Task Workflow",
            "summary": "Immediate PATCH updates on status and assignee fields without modal overhead.",
            "steps": [
                "Update status or assignee inline; project progress recalculates on the backend.",
            ],
            "pro_tip": "Combine project + status filters for focused sprint triage.",
            "shortcut": "Bookmark filtered URLs like /tasks?project=<id>.",
        },
        ("team", "beginner"): {
            "headline": "Adding Collaborators to Your Project",
            "summary": "Add teammates to a project so you can assign tasks and clarify roles.",
            "steps": [
                "Select the target project in the 'Add Collaborator' form.",
                "Enter your teammate's full name, email, and role (Member, Owner, or Viewer).",
                "Click 'Add' — they will immediately appear in Task assignee dropdowns.",
            ],
            "pro_tip": "Removing a teammate safely unassigns their tasks without deleting any work.",
            "shortcut": None,
        },
        ("dashboard", "beginner"): {
            "headline": "Navigating Your TaskFlow Dashboard",
            "summary": "Your dashboard summarizes active projects, completed tasks, and your current SkillGuide level.",
            "steps": [
                "Use the left sidebar to switch between Projects, Tasks, Team, Skill Check, and Settings.",
                "Complete the 2-minute Skill Check if you haven't yet so guidance matches your level.",
                "Start by creating your first project from the 'New Project' button.",
            ],
            "pro_tip": "You can hide or reopen this assistant panel anytime using the top-right button.",
            "shortcut": None,
        },
    }

    def generate(self, context: dict) -> AIExplanationPayload:
        feature = context.get("feature_key", "dashboard")
        level = context.get("skill_level", "beginner")
        question = (context.get("user_question") or "").strip()

        entry = (
            self.CATALOG.get((feature, level))
            or self.CATALOG.get((feature, "beginner"))
            or self.CATALOG[("dashboard", "beginner")]
        )
        payload = dict(entry)
        if question:
            payload["summary"] = f"Regarding \"{question}\": {payload['summary']}"
        return AIExplanationPayload(**payload)


class GroqProvider(BaseAIProvider):
    name = "groq"

    def generate(self, context: dict) -> AIExplanationPayload:
        if not settings.GROQ_API_KEY:
            raise RuntimeError("GROQ_API_KEY not configured")
        with httpx.Client(timeout=8.0) as client:
            res = client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.GROQ_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.GROQ_MODEL,
                    "temperature": 0.2,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": json.dumps(context)},
                    ],
                },
            )
            res.raise_for_status()
            content = res.json()["choices"][0]["message"]["content"]
            return AIExplanationPayload.model_validate_json(content)


class GeminiProvider(BaseAIProvider):
    name = "gemini"

    def generate(self, context: dict) -> AIExplanationPayload:
        if not settings.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY not configured")
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
        )
        with httpx.Client(timeout=8.0) as client:
            res = client.post(
                url,
                json={
                    "contents": [
                        {"parts": [{"text": f"{SYSTEM_PROMPT}\n\nContext JSON:\n{json.dumps(context)}"}]}
                    ],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.2},
                },
            )
            res.raise_for_status()
            text = res.json()["candidates"][0]["content"]["parts"][0]["text"]
            return AIExplanationPayload.model_validate_json(text)


class OllamaProvider(BaseAIProvider):
    name = "ollama"

    def generate(self, context: dict) -> AIExplanationPayload:
        with httpx.Client(timeout=8.0) as client:
            res = client.post(
                f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/generate",
                json={
                    "model": settings.OLLAMA_MODEL,
                    "format": "json",
                    "stream": False,
                    "prompt": f"{SYSTEM_PROMPT}\n\nContext JSON:\n{json.dumps(context)}",
                },
            )
            res.raise_for_status()
            text = res.json()["response"]
            return AIExplanationPayload.model_validate_json(text)


def get_configured_provider() -> BaseAIProvider | None:
    provider_name = (settings.AI_PROVIDER or "").strip().lower()
    if provider_name == "groq" and settings.GROQ_API_KEY:
        return GroqProvider()
    if provider_name == "gemini" and settings.GEMINI_API_KEY:
        return GeminiProvider()
    if provider_name == "ollama" and settings.OLLAMA_BASE_URL:
        return OllamaProvider()
    return None
