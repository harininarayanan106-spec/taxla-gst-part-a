import apiClient from './api-client';
import { ENDPOINTS } from './endpoints';

export interface DashboardMetrics {
  total_leads: number;
  active_applications: number;
  pending_reviews: number;
  completed_this_month: number;
  avg_turnaround_hours: number;
  applications_by_stage: { stage: string; count: number }[];
  applications_by_service: { service: string; count: number }[];
  bot_runs_last_14_days: { date: string; success: number; failed: number }[];
  payments_last_6_months: { month: string; amount: number }[];
  team_workload: { user_id: number | null; name: string; open_tasks: number }[];
  needs_attention: { kind: string; id: number; title: string; detail: string; href: string }[];
}

export const dashboardApi = {
  async getMetrics(): Promise<DashboardMetrics> {
    return await apiClient<DashboardMetrics>(ENDPOINTS.DASHBOARD.METRICS);
  },
};
