export interface UserProfile {
  full_name: string;
  job_role: string;
  avatar_url: string | null;
  tracking_consent: boolean;
  assistant_visible: boolean;
  theme: "light" | "dark";
  notifications_enabled: boolean;
  onboarding_completed: boolean;
}

export interface User {
  id: string;
  email: string;
  role: "user" | "admin";
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  profile: UserProfile;
}

export interface AuthTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface MessageResponse {
  message: string;
  dev_reset_token?: string | null;
}

export interface ProfileUpdatePayload {
  full_name?: string;
  job_role?: string;
  tracking_consent?: boolean;
  assistant_visible?: boolean;
  theme?: "light" | "dark";
  notifications_enabled?: boolean;
}
