export interface Project {
  id: string;
  owner_id: string;
  name: string;
  key: string;
  description: string;
  status: "active" | "completed" | "archived";
  created_at: string;
  updated_at: string;
  total_tasks: number;
  completed_tasks: number;
  progress_percent: number;
  member_count: number;
}

export interface TeamMember {
  id: string;
  project_id: string;
  display_name: string;
  email: string;
  member_role: "owner" | "member" | "viewer";
  created_at: string;
}

export interface TaskItem {
  id: string;
  project_id: string;
  project_name: string;
  assignee_id: string | null;
  assignee_name: string | null;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high";
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  is_read: boolean;
  created_at: string;
}

export interface AssessmentQuestion {
  id: string;
  category: string;
  prompt: string;
  options_json: string[];
  order_index: number;
}

export interface AssessmentReview {
  question_id: string;
  category: string;
  prompt: string;
  options: string[];
  selected_option_index: number;
  correct_option_index: number;
  is_correct: boolean;
  explanation: string;
}

export interface AssessmentResult {
  id: string;
  raw_score: number;
  max_score: number;
  percentage: number;
  assigned_level: "beginner" | "intermediate" | "expert";
  explanation: string;
  completed_at: string;
  reviews: AssessmentReview[];
}

export interface SkillHistoryItem {
  id: string;
  previous_level: string | null;
  new_level: string;
  previous_score: number | null;
  new_score: number;
  reason: string;
  signals_snapshot: Record<string, unknown>;
  created_at: string;
}

export interface SkillProfile {
  current_level: "beginner" | "intermediate" | "expert";
  composite_score: number;
  assessment_score: number;
  completion_score: number;
  error_score: number;
  help_score: number;
  time_score: number;
  sample_count: number;
  last_evaluated_at: string;
  history: SkillHistoryItem[];
}

export interface TutorialStep {
  id: string;
  step_number: number;
  title: string;
  explanation: string;
  expected_action: string;
  hint_text: string;
}

export interface TutorialItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  target_level: "beginner" | "intermediate" | "expert";
  feature_key: string;
  format: string;
  estimated_minutes: number;
  status: "not_started" | "in_progress" | "completed" | "skipped" | "dismissed";
  current_step: number;
  steps: TutorialStep[];
}

export interface AIExplanationPayload {
  headline: string;
  summary: string;
  steps: string[];
  pro_tip: string;
  shortcut: string | null;
}

export interface AIExplainResponse {
  id: string;
  feature_key: string;
  skill_level: string;
  provider: string;
  fallback_used: boolean;
  latency_ms: number;
  explanation: AIExplanationPayload;
}
