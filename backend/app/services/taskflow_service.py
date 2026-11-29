from fastapi import status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.exceptions import AppException
from app.models.taskflow import Notification, Project, Task, TeamMember
from app.models.user import User
from app.schemas.taskflow import (
    NotificationResponse,
    ProjectCreate,
    ProjectResponse,
    ProjectUpdate,
    TaskCreate,
    TaskResponse,
    TaskUpdate,
    TeamMemberCreate,
    TeamMemberResponse,
)


class TaskFlowService:
    def __init__(self, db: Session):
        self.db = db

    def list_projects(self, user: User) -> list[ProjectResponse]:
        stmt = (
            select(Project)
            .options(selectinload(Project.tasks), selectinload(Project.members))
            .where(Project.owner_id == user.id)
            .order_by(Project.created_at.desc())
            .execution_options(populate_existing=True)
        )
        projects = self.db.execute(stmt).scalars().all()
        return [self._to_project_response(p) for p in projects]

    def create_project(self, user: User, payload: ProjectCreate) -> ProjectResponse:
        project = Project(
            owner_id=user.id,
            name=payload.name.strip(),
            key=payload.key.strip().upper(),
            description=payload.description.strip(),
            status="active",
        )
        # Automatically add owner as initial team member so they can self-assign tasks
        owner_member = TeamMember(
            user_id=user.id,
            display_name=user.profile.full_name,
            email=user.email,
            member_role="owner",
        )
        project.members.append(owner_member)
        self.db.add(project)
        self.db.add(
            Notification(
                user_id=user.id,
                title="Project created",
                message=f"Project '{project.name}' ({project.key}) is ready for tasks.",
                category="project",
            )
        )
        self.db.commit()
        return self.get_project(user, project.id)

    def get_project(self, user: User, project_id: str) -> ProjectResponse:
        project = self._get_owned_project(user.id, project_id)
        return self._to_project_response(project)

    def update_project(self, user: User, project_id: str, payload: ProjectUpdate) -> ProjectResponse:
        project = self._get_owned_project(user.id, project_id)
        for key, value in payload.model_dump(exclude_unset=True).items():
            if value is not None:
                setattr(project, key, value.strip() if isinstance(value, str) else value)
        self.db.commit()
        return self.get_project(user, project_id)

    def delete_project(self, user: User, project_id: str) -> None:
        project = self._get_owned_project(user.id, project_id)
        self.db.delete(project)
        self.db.commit()

    def list_team_members(self, user: User, project_id: str | None = None) -> list[TeamMemberResponse]:
        stmt = (
            select(TeamMember)
            .join(Project, Project.id == TeamMember.project_id)
            .where(Project.owner_id == user.id)
            .order_by(TeamMember.created_at.asc())
        )
        if project_id:
            stmt = stmt.where(TeamMember.project_id == project_id)
        members = self.db.execute(stmt).scalars().all()
        return [TeamMemberResponse.model_validate(m) for m in members]

    def add_team_member(self, user: User, project_id: str, payload: TeamMemberCreate) -> TeamMemberResponse:
        project = self._get_owned_project(user.id, project_id)
        member = TeamMember(
            project_id=project.id,
            display_name=payload.display_name.strip(),
            email=payload.email.lower(),
            member_role=payload.member_role,
        )
        self.db.add(member)
        self.db.add(
            Notification(
                user_id=user.id,
                title="Team member added",
                message=f"{member.display_name} joined '{project.name}' as {member.member_role}.",
                category="team",
            )
        )
        self.db.commit()
        self.db.refresh(member)
        return TeamMemberResponse.model_validate(member)

    def remove_team_member(self, user: User, member_id: str) -> None:
        stmt = (
            select(TeamMember)
            .join(Project, Project.id == TeamMember.project_id)
            .where(TeamMember.id == member_id, Project.owner_id == user.id)
        )
        member = self.db.execute(stmt).scalar_one_or_none()
        if not member:
            raise AppException("Team member not found.", status.HTTP_404_NOT_FOUND, "MEMBER_NOT_FOUND")
        self.db.delete(member)
        self.db.commit()

    def list_tasks(
        self,
        user: User,
        project_id: str | None = None,
        task_status: str | None = None,
    ) -> list[TaskResponse]:
        stmt = (
            select(Task)
            .join(Project, Project.id == Task.project_id)
            .options(selectinload(Task.project), selectinload(Task.assignee))
            .where(Project.owner_id == user.id)
            .order_by(Task.created_at.desc())
        )
        if project_id:
            stmt = stmt.where(Task.project_id == project_id)
        if task_status:
            stmt = stmt.where(Task.status == task_status)
        tasks = self.db.execute(stmt).scalars().all()
        return [self._to_task_response(t) for t in tasks]

    def create_task(self, user: User, payload: TaskCreate) -> TaskResponse:
        project = self._get_owned_project(user.id, payload.project_id)
        assignee_name: str | None = None
        if payload.assignee_id:
            member = self._validate_project_member(project.id, payload.assignee_id)
            assignee_name = member.display_name

        task = Task(
            project_id=project.id,
            assignee_id=payload.assignee_id,
            created_by=user.id,
            title=payload.title.strip(),
            description=payload.description.strip(),
            status=payload.status,
            priority=payload.priority,
            due_date=payload.due_date,
        )
        self.db.add(task)
        if assignee_name:
            self.db.add(
                Notification(
                    user_id=user.id,
                    title="Task assigned",
                    message=f"'{task.title}' was assigned to {assignee_name} in {project.name}.",
                    category="task",
                )
            )
        self.db.commit()
        return self._get_task_response(user.id, task.id)

    def update_task(self, user: User, task_id: str, payload: TaskUpdate) -> TaskResponse:
        stmt = (
            select(Task)
            .join(Project, Project.id == Task.project_id)
            .options(selectinload(Task.project), selectinload(Task.assignee))
            .where(Task.id == task_id, Project.owner_id == user.id)
        )
        task = self.db.execute(stmt).scalar_one_or_none()
        if not task:
            raise AppException("Task not found.", status.HTTP_404_NOT_FOUND, "TASK_NOT_FOUND")

        updates = payload.model_dump(exclude_unset=True)
        prev_assignee = task.assignee_id
        prev_status = task.status

        if "assignee_id" in updates and updates["assignee_id"]:
            self._validate_project_member(task.project_id, updates["assignee_id"])

        for key, value in updates.items():
            if isinstance(value, str) and key in ("title", "description"):
                setattr(task, key, value.strip())
            else:
                setattr(task, key, value)

        if "status" in updates and updates["status"] == "done" and prev_status != "done":
            self.db.add(
                Notification(
                    user_id=user.id,
                    title="Task completed",
                    message=f"'{task.title}' was marked Done in {task.project.name}.",
                    category="task",
                )
            )
        elif "assignee_id" in updates and updates["assignee_id"] and updates["assignee_id"] != prev_assignee:
            member = self._validate_project_member(task.project_id, updates["assignee_id"])
            self.db.add(
                Notification(
                    user_id=user.id,
                    title="Task reassigned",
                    message=f"'{task.title}' is now assigned to {member.display_name}.",
                    category="task",
                )
            )

        self.db.commit()
        return self._get_task_response(user.id, task.id)

    def delete_task(self, user: User, task_id: str) -> None:
        stmt = (
            select(Task)
            .join(Project, Project.id == Task.project_id)
            .where(Task.id == task_id, Project.owner_id == user.id)
        )
        task = self.db.execute(stmt).scalar_one_or_none()
        if not task:
            raise AppException("Task not found.", status.HTTP_404_NOT_FOUND, "TASK_NOT_FOUND")
        self.db.delete(task)
        self.db.commit()

    def list_notifications(self, user: User) -> list[NotificationResponse]:
        stmt = (
            select(Notification)
            .where(Notification.user_id == user.id)
            .order_by(Notification.created_at.desc())
            .limit(50)
        )
        items = self.db.execute(stmt).scalars().all()
        return [NotificationResponse.model_validate(n) for n in items]

    def mark_notification_read(self, user: User, notification_id: str) -> NotificationResponse:
        stmt = select(Notification).where(
            Notification.id == notification_id, Notification.user_id == user.id
        )
        notif = self.db.execute(stmt).scalar_one_or_none()
        if not notif:
            raise AppException("Notification not found.", status.HTTP_404_NOT_FOUND, "NOT_FOUND")
        notif.is_read = True
        self.db.commit()
        return NotificationResponse.model_validate(notif)

    def mark_all_notifications_read(self, user: User) -> None:
        stmt = select(Notification).where(
            Notification.user_id == user.id, Notification.is_read.is_(False)
        )
        for notif in self.db.execute(stmt).scalars().all():
            notif.is_read = True
        self.db.commit()

    def _get_owned_project(self, user_id: str, project_id: str) -> Project:
        stmt = (
            select(Project)
            .options(selectinload(Project.tasks), selectinload(Project.members))
            .where(Project.id == project_id, Project.owner_id == user_id)
            .execution_options(populate_existing=True)
        )
        project = self.db.execute(stmt).scalar_one_or_none()
        if not project:
            raise AppException("Project not found.", status.HTTP_404_NOT_FOUND, "PROJECT_NOT_FOUND")
        return project

    def _validate_project_member(self, project_id: str, member_id: str) -> TeamMember:
        stmt = select(TeamMember).where(
            TeamMember.id == member_id, TeamMember.project_id == project_id
        )
        member = self.db.execute(stmt).scalar_one_or_none()
        if not member:
            raise AppException(
                "Selected assignee does not belong to this project.",
                status.HTTP_400_BAD_REQUEST,
                "INVALID_ASSIGNEE",
            )
        return member

    def _get_task_response(self, user_id: str, task_id: str) -> TaskResponse:
        stmt = (
            select(Task)
            .join(Project, Project.id == Task.project_id)
            .options(selectinload(Task.project), selectinload(Task.assignee))
            .where(Task.id == task_id, Project.owner_id == user_id)
        )
        task = self.db.execute(stmt).scalar_one()
        return self._to_task_response(task)

    @staticmethod
    def _to_project_response(p: Project) -> ProjectResponse:
        total = len(p.tasks)
        completed = sum(1 for t in p.tasks if t.status == "done")
        progress = int(round((completed / total) * 100)) if total > 0 else 0
        return ProjectResponse(
            id=p.id,
            owner_id=p.owner_id,
            name=p.name,
            key=p.key,
            description=p.description,
            status=p.status,
            created_at=p.created_at,
            updated_at=p.updated_at,
            total_tasks=total,
            completed_tasks=completed,
            progress_percent=progress,
            member_count=len(p.members),
        )

    @staticmethod
    def _to_task_response(t: Task) -> TaskResponse:
        return TaskResponse(
            id=t.id,
            project_id=t.project_id,
            project_name=t.project.name if t.project else "",
            assignee_id=t.assignee_id,
            assignee_name=t.assignee.display_name if t.assignee else None,
            title=t.title,
            description=t.description,
            status=t.status,
            priority=t.priority,
            due_date=t.due_date,
            created_at=t.created_at,
            updated_at=t.updated_at,
        )
