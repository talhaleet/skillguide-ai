import { api } from "./api";
import type {
  AIExplainResponse,
  AssessmentQuestion,
  AssessmentResult,
  SkillProfile,
  TutorialItem,
} from "../types/taskflow";

export const onboardingService = {
  async getAssessmentQuestions(): Promise<AssessmentQuestion[]> {
    const { data } = await api.get<AssessmentQuestion[]>("/assessments/questions");
    return data;
  },

  async submitAssessment(
    answers: Array<{ question_id: string; selected_option_index: number; time_spent_ms: number }>
  ): Promise<AssessmentResult> {
    const { data } = await api.post<AssessmentResult>("/assessments/submit", { answers });
    return data;
  },

  async getLatestAssessment(): Promise<AssessmentResult | null> {
    const { data } = await api.get<AssessmentResult | null>("/assessments/latest");
    return data;
  },

  async getSkillProfile(): Promise<SkillProfile> {
    const { data } = await api.get<SkillProfile>("/skills/me");
    return data;
  },

  async trackEvent(payload: {
    event_type:
      | "page_visit"
      | "feature_use"
      | "task_start"
      | "task_complete"
      | "action_failed"
      | "repeated_attempt"
      | "help_request"
      | "tutorial_skip"
      | "tutorial_complete"
      | "guidance_dismiss";
    page_path: string;
    feature_key: string;
    duration_ms?: number;
    metadata_json?: Record<string, unknown>;
  }): Promise<void> {
    try {
      await api.post("/events", payload);
    } catch {
      // Behaviour tracking must never block user interactions
    }
  },

  async getContextualTutorials(featureKey?: string): Promise<TutorialItem[]> {
    const { data } = await api.get<TutorialItem[]>("/tutorials/contextual", {
      params: featureKey ? { feature_key: featureKey } : undefined,
    });
    return data;
  },

  async updateTutorialProgress(
    tutorialId: string,
    payload: {
      status: "not_started" | "in_progress" | "completed" | "skipped" | "dismissed";
      current_step: number;
    }
  ): Promise<TutorialItem> {
    const { data } = await api.post<TutorialItem>(`/tutorials/${tutorialId}/progress`, payload);
    return data;
  },

  async recalculateSkill(): Promise<SkillProfile> {
    const { data } = await api.post<SkillProfile>("/skills/recalculate");
    return data;
  },

  async explainContext(payload: {
    feature_key: string;
    page_path: string;
    user_question?: string;
  }): Promise<AIExplainResponse> {
    const { data } = await api.post<AIExplainResponse>("/ai/explain", {
      feature_key: payload.feature_key,
      page_path: payload.page_path,
      user_question: payload.user_question ?? "",
    });
    return data;
  },
};
