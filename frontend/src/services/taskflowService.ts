import { api } from "./api";
import type { NotificationItem, Project, TaskItem, TeamMember } from "../types/taskflow";

export const taskflowService = {
  async listProjects(): Promise<Project[]> {
    const { data } = await api.get<Project[]>("/projects");
    return data;
  },

  async createProject(payload: { name: string; key: string; description: string }): Promise<Project> {
    const { data } = await api.post<Project>("/projects", payload);
    return data;
  },

  async updateProject(
    id: string,
    payload: { name?: string; description?: string; status?: "active" | "completed" | "archived" }
  ): Promise<Project> {
    const { data } = await api.patch<Project>(`/projects/${id}`, payload);
    return data;
  },

  async deleteProject(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },

  async listTeam(projectId?: string): Promise<TeamMember[]> {
    const { data } = await api.get<TeamMember[]>("/team", {
      params: projectId ? { project_id: projectId } : undefined,
    });
    return data;
  },

  async addTeamMember(
    projectId: string,
    payload: { display_name: string; email: string; member_role: "owner" | "member" | "viewer" }
  ): Promise<TeamMember> {
    const { data } = await api.post<TeamMember>(`/projects/${projectId}/members`, payload);
    return data;
  },

  async removeTeamMember(memberId: string): Promise<void> {
    await api.delete(`/team/${memberId}`);
  },

  async listTasks(filters?: { project_id?: string; status_filter?: string }): Promise<TaskItem[]> {
    const { data } = await api.get<TaskItem[]>("/tasks", { params: filters });
    return data;
  },

  async createTask(payload: {
    project_id: string;
    title: string;
    description?: string;
    priority: "low" | "medium" | "high";
    assignee_id?: string | null;
  }): Promise<TaskItem> {
    const { data } = await api.post<TaskItem>("/tasks", payload);
    return data;
  },

  async updateTask(
    taskId: string,
    payload: {
      title?: string;
      description?: string;
      status?: "todo" | "in_progress" | "review" | "done";
      priority?: "low" | "medium" | "high";
      assignee_id?: string | null;
    }
  ): Promise<TaskItem> {
    const { data } = await api.patch<TaskItem>(`/tasks/${taskId}`, payload);
    return data;
  },

  async deleteTask(taskId: string): Promise<void> {
    await api.delete(`/tasks/${taskId}`);
  },

  async listNotifications(): Promise<NotificationItem[]> {
    const { data } = await api.get<NotificationItem[]>("/notifications");
    return data;
  },

  async markNotificationRead(id: string): Promise<NotificationItem> {
    const { data } = await api.patch<NotificationItem>(`/notifications/${id}/read`);
    return data;
  },

  async markAllNotificationsRead(): Promise<void> {
    await api.post("/notifications/read-all");
  },
};
