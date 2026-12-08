
import apiClient from './api-client';
import { ENDPOINTS } from './endpoints';

export interface BackendApplication {
  id: number;
  application_number: string;
  customer_id: number;
  service_version_id: number;
  customer_name?: string | null;
  service_code?: string | null;
  service_name?: string | null;
  stage: string;
  priority: string;
  payment_status: string;
  collection_method?: string;
  source_channel?: string;
  created_at?: string;
}

export interface BackendApplicationCreate {
  customer_id?: number;
  customer_name?: string;
  customer_phone?: string;
  service_version_id?: number;
  service_code?: string;
  priority?: string;
  stage?: string;
  payment_status?: string;
  collection_method?: string;
  source_channel?: string;
}

export const applicationsApi = {
  async getApplications(): Promise<BackendApplication[]> {
    return await apiClient<BackendApplication[]>(ENDPOINTS.APPLICATIONS.BASE);
  },

  async getApplicationById(id: number): Promise<BackendApplication> {
    return await apiClient<BackendApplication>(ENDPOINTS.APPLICATIONS.BY_ID(id));
  },

  async createApplication(data: BackendApplicationCreate): Promise<BackendApplication> {
    return await apiClient<BackendApplication>(ENDPOINTS.APPLICATIONS.BASE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
