import { apiClient } from './api-client';
import { ENDPOINTS } from './endpoints';

export interface RoleRecord {
  id: number;
  name: string;
  code: string;
  description: string | null;
  is_system: boolean;
  created_at: string;
  updated_at: string;
}

export interface RolePayload {
  name: string;
  code: string;
  description: string | null;
}

export interface RoleDeleteResponse {
  message: string;
  role_id: number;
}

export const roleService = {
  list(): Promise<RoleRecord[]> {
    return apiClient<RoleRecord[]>(ENDPOINTS.ROLES.BASE);
  },

  get(roleId: number): Promise<RoleRecord> {
    return apiClient<RoleRecord>(ENDPOINTS.ROLES.BY_ID(roleId));
  },

  create(payload: RolePayload): Promise<RoleRecord> {
    return apiClient<RoleRecord>(ENDPOINTS.ROLES.BASE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(roleId: number, payload: RolePayload): Promise<RoleRecord> {
    return apiClient<RoleRecord>(ENDPOINTS.ROLES.BY_ID(roleId), {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  delete(roleId: number): Promise<RoleDeleteResponse> {
    return apiClient<RoleDeleteResponse>(ENDPOINTS.ROLES.BY_ID(roleId), {
      method: 'DELETE',
    });
  },
};
