import { apiClient } from '@/services/api';
import type { StatutoryApplication } from '../types/applications.types';
import { applications as mockApps } from '@/data/mockData';

export const applicationsService = {
  async getApplications(): Promise<StatutoryApplication[]> {
    try {
      return await apiClient<StatutoryApplication[]>('/applications');
    } catch {
      return mockApps as unknown as StatutoryApplication[];
    }
  },

  async getApplicationById(
    id: number
  ): Promise<StatutoryApplication | undefined> {
    try {
      return await apiClient<StatutoryApplication>(`/applications/${id}`);
    } catch {
      return (mockApps as unknown as StatutoryApplication[]).find(
        (application) => application.id === id
      );
    }
  },
};