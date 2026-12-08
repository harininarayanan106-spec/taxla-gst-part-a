
import apiClient from './api-client';
import { ENDPOINTS } from './endpoints';

// Backend primary keys are UUIDs, serialized as strings.
export interface BackendCustomer {
  id: string;
  display_name: string;
  legal_name?: string | null;
  customer_type: string;
  phone: string;
  email?: string | null;
  city?: string | null;
  status: string;
  created_at?: string;
}

export interface BackendCustomerCreate {
  display_name: string;
  legal_name?: string;
  customer_type?: string;
  phone: string;
  email?: string;
  city?: string;
  status?: string;
}

export interface BackendLead {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  business?: string | null;
  service_code: string;
  source: string;
  status: string;
  created_at?: string;
}

export interface BackendLeadCreate {
  name: string;
  phone: string;
  email?: string;
  business?: string;
  business_name?: string;
  service_code?: string;
  source?: string;
  status?: string;
}

export const crmApi = {
  async getCustomers(): Promise<BackendCustomer[]> {
    return await apiClient<BackendCustomer[]>(ENDPOINTS.CRM.CUSTOMERS);
  },

  async createCustomer(data: BackendCustomerCreate): Promise<BackendCustomer> {
    return await apiClient<BackendCustomer>(ENDPOINTS.CRM.CUSTOMERS, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getLeads(): Promise<BackendLead[]> {
    return await apiClient<BackendLead[]>(ENDPOINTS.CRM.LEADS);
  },

  async createLead(data: BackendLeadCreate): Promise<BackendLead> {
    return await apiClient<BackendLead>(ENDPOINTS.CRM.LEADS, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
