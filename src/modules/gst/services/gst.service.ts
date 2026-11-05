import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api';
import type { GstReadinessItem } from '../types/gst.types';
import { GST_READINESS_ITEMS } from '../constants/gst.constants';

export const gstService = {
  async getReadiness(): Promise<GstReadinessItem[]> {
    try {
      return await apiClient<GstReadinessItem[]>('/gst/readiness');
    } catch {
      return GST_READINESS_ITEMS;
    }
  },
};

export function useGstReadiness() {
  return useQuery({
    queryKey: ['gst', 'readiness'],
    queryFn: () => gstService.getReadiness(),
    initialData: GST_READINESS_ITEMS,
  });
}

