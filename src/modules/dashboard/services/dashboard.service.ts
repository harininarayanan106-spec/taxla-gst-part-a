import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api';
import type { DashboardMetrics } from '../types/dashboard.types';
import { INITIAL_DASHBOARD_METRICS } from '../constants/dashboard.constants';

export const dashboardService = {
  async getMetrics(): Promise<DashboardMetrics> {
    try {
      return await apiClient<DashboardMetrics>('/dashboard/metrics');
    } catch {
      return INITIAL_DASHBOARD_METRICS;
    }
  },
};

export function useDashboardMetrics() {
  return useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: () => dashboardService.getMetrics(),
    initialData: INITIAL_DASHBOARD_METRICS,
  });
}

