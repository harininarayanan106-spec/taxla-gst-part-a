import { useQuery } from '@tanstack/react-query';
import { udyamService } from '@/services/api/ops.service';

/**
 * Readiness is computed by the backend from real configuration and state.
 * There is deliberately NO hard-coded fallback: if the API fails, the UI shows the error
 * instead of claiming the service is "verified".
 */
export const msmeService = {
  getReadiness: () => udyamService.readiness(),
  getSummary: () => udyamService.summary(),
};

export function useMsmeReadiness() {
  return useQuery({ queryKey: ['msme', 'readiness'], queryFn: msmeService.getReadiness });
}

export function useMsmeSummary() {
  return useQuery({ queryKey: ['msme', 'summary'], queryFn: msmeService.getSummary, refetchInterval: 30000 });
}
