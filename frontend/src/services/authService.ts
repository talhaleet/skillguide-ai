import { api } from "./api";
import type { AuthTokenResponse, MessageResponse, ProfileUpdatePayload, User } from "../types/auth";

export const authService = {
  async register(payload: {
    email: string;
    password: string;
    full_name: string;
    job_role?: string;
    tracking_consent: boolean;
  }): Promise<AuthTokenResponse> {
    const { data } = await api.post<AuthTokenResponse>("/auth/register", payload);
    return data;
  },

  async login(payload: { email: string; password: string }): Promise<AuthTokenResponse> {
    const { data } = await api.post<AuthTokenResponse>("/auth/login", payload);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } catch {
      // Clear local session regardless of network outcome
    }
  },

  async getMe(): Promise<User> {
    const { data } = await api.get<User>("/users/me");
    return data;
  },

  async updateProfile(payload: ProfileUpdatePayload): Promise<User> {
    const { data } = await api.patch<User>("/users/me", payload);
    return data;
  },

  async forgotPassword(email: string): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>("/auth/forgot-password", { email });
    return data;
  },

  async resetPassword(token: string, new_password: string): Promise<MessageResponse> {
    const { data } = await api.post<MessageResponse>("/auth/reset-password", {
      token,
      new_password,
    });
    return data;
  },
};
