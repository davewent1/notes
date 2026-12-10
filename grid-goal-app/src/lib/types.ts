export type Goal = {
  id: string;
  user_id: string;
  title: string;
  target_metric: string;
  start_value: number;
  target_value: number;
  deadline: string;
  days_per_week: number;
  context: string | null;
  status: "draft" | "active" | "completed" | "archived";
  created_at: string;
};
