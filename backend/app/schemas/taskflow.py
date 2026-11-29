from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    key: str = Field(min_length=2, max_length=12)
    description: str = Field(default="", max_length=2000)


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=2000)
    status: str | None = Field(default=None, pattern="^(active|completed|archived)$")


class TeamMemberCreate(BaseModel):
    display_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    member_role: str = Field(default="member", pattern="^(owner|member|viewer)$")


class TeamMemberResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    project_id: str
    display_name: str
    email: str
    member_role: str
    created_at: datetime


class ProjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_id: str
    name: str
    key: str
    description: str
    status: str
    created_at: datetime
    updated_at: datetime
    total_tasks: int = 0
    completed_tasks: int = 0
    progress_percent: int = 0
    member_count: int = 0


class TaskCreate(BaseModel):
    project_id: str
    title: str = Field(min_length=2, max_length=200)
    description: str = Field(default="", max_length=2000)
    status: str = Field(default="todo", pattern="^(todo|in_progress|review|done)$")
    priority: str = Field(default="medium", pattern="^(low|medium|high)$")
    assignee_id: str | None = None
    due_date: datetime | None = None


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    status: str | None = Field(default=None, pattern="^(todo|in_progress|review|done)$")
    priority: str | None = Field(default=None, pattern="^(low|medium|high)$")
    assignee_id: str | None = None
    due_date: datetime | None = None


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    project_id: str
    project_name: str = ""
    assignee_id: str | None
    assignee_name: str | None = None
    title: str
    description: str
    status: str
    priority: str
    due_date: datetime | None
    created_at: datetime
    updated_at: datetime


class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    message: str
    category: str
    is_read: bool
    created_at: datetime
