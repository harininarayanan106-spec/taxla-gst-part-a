import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api';
import type { MsmeReadinessItem } from '../types/msme.types';
import { UDYAM_READINESS_ITEMS } from '../constants/msme.constants';

export const msmeService = {
  async getReadiness(): Promise<MsmeReadinessItem[]> {
    try {
      return await apiClient<MsmeReadinessItem[]>('/msme/readiness');
    } catch {
      return UDYAM_READINESS_ITEMS;
    }
  },
};

export function useMsmeReadiness() {
  return useQuery({
    queryKey: ['msme', 'readiness'],
    queryFn: () => msmeService.getReadiness(),
    initialData: UDYAM_READINESS_ITEMS,
  });
}

