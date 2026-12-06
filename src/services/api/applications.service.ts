
import apiClient from './api-client';
import { ENDPOINTS } from './endpoints';

export interface BackendApplication {
  id: number;
  application_number: string;
  customer_id: number;
  service_version_id: number;
  assigned_to_user_id?: number | null;
  customer_name?: string | null;
  customer_business?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
  customer_city?: string | null;
  service_code?: string | null;
  service_name?: string | null;
  assigned_to_user_name?: string | null;
  assigned_to_user_email?: string | null;
  assigned_to_user_role?: string | null;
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
  assigned_to_user_id?: number | null;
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

  /** Permanently delete an application and all its data. Cannot be undone. */
  /** Same rules the server applies on DELETE: may this application be deleted now, and if not, why. */
  async deletionCheck(id: number): Promise<{
    application_id: number; can_delete: boolean; reasons: string[];
    payment_status?: string; payments_retained?: boolean;
  }> {
    return apiClient(`${ENDPOINTS.APPLICATIONS.BY_ID(id)}/deletion-check`);
  },
  async deleteApplication(id: number): Promise<void> {
    await apiClient<void>(ENDPOINTS.APPLICATIONS.BY_ID(id), { method: 'DELETE' });
  },
};
