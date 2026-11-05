import apiClient from './api-client';
import { ENDPOINTS } from './endpoints';

export interface DashboardMetrics {
  total_leads: number;
  active_applications: number;
  pending_reviews: number;
  completed_this_month: number;
  avg_turnaround_hours: number;
}

export const dashboardApi = {
  async getMetrics(): Promise<DashboardMetrics> {
    return await apiClient<DashboardMetrics>(ENDPOINTS.DASHBOARD.METRICS);
  },
};

