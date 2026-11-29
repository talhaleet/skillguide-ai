import { api } from "./api";

export interface SkillProgressionPoint {
  timestamp: string;
  score: number;
  level: string;
  reason: string;
}

export interface FeatureUsageItem {
  feature_key: string;
  count: number;
}

export interface AchievementItem {
  key: string;
  title: string;
  description: string;
  earned: boolean;
}

export interface RecentActivityItem {
  event_type: string;
  feature_key: string;
  page_path: string;
  created_at: string;
}

export interface UserAnalytics {
  current_level: string;
  composite_score: number;
  assessment_score: number;
  completion_score: number;
  error_score: number;
  help_score: number;
  time_score: number;
  sample_count: number;
  tutorials_completed: number;
  tutorials_total: number;
  tutorials_remaining: number;
  help_requests_count: number;
  total_events_count: number;
  skill_progression: SkillProgressionPoint[];
  most_used_features: FeatureUsageItem[];
  achievements: AchievementItem[];
  recent_activity: RecentActivityItem[];
}

export interface AdminAnalytics {
  total_users: number;
  skill_distribution: Array<{ level: string; count: number }>;
  tutorial_completion_rate: number;
  avg_time_to_first_success_sec: number | null;
  total_help_requests: number;
  avg_help_requests_per_user: number;
  common_errors: FeatureUsageItem[];
  total_events: number;
  feedback_count: number;
  avg_rating: number | null;
  avg_sus_score: number | null;
}

export interface FeedbackRecord {
  id: string;
  context_page: string;
  rating: number;
  category: string;
  comment: string;
  sus_score: number | null;
  created_at: string;
}

export const analyticsService = {
  async getUserAnalytics(): Promise<UserAnalytics> {
    const { data } = await api.get<UserAnalytics>("/analytics/me");
    return data;
  },

  async getAdminAnalytics(): Promise<AdminAnalytics> {
    const { data } = await api.get<AdminAnalytics>("/analytics/admin");
    return data;
  },

  async submitFeedback(payload: {
    context_page: string;
    rating: number;
    category: "usability" | "guidance" | "bug" | "suggestion" | "sus";
    comment: string;
    sus_scores?: number[];
  }): Promise<FeedbackRecord> {
    const { data } = await api.post<FeedbackRecord>("/feedback", payload);
    return data;
  },

  async listMyFeedback(): Promise<FeedbackRecord[]> {
    const { data } = await api.get<FeedbackRecord[]>("/feedback/me");
    return data;
  },
};
