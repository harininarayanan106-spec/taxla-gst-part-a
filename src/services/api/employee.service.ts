
import { apiClient } from './api-client';

export type EmployeeRole =
  | 'Admin'
  | 'Associate'
  | 'Operational Lead'
  | 'Reviewer';

export type EmployeeStatus = 'Active' | 'Disabled';

export interface Employee {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role_id: number;
  role: EmployeeRole;
  account_status: EmployeeStatus;
  date_joined: string;
}

export interface EmployeeListResponse {
  items: Employee[];
  total: number;
  limit: number;
  offset: number;
}

export interface EmployeeCreateRequest {
  name: string;
  email: string;
  phone: string;
  role: EmployeeRole;
  password: string;
}

export interface EmployeeStatusUpdateRequest {
  is_active: boolean;
}

export interface EmployeeRoleUpdateRequest {
  role: EmployeeRole;
}

export interface EmployeeListParams {
  search?: string;
  role?: EmployeeRole;
  status?: EmployeeStatus;
  limit?: number;
  offset?: number;
}

const EMPLOYEE_ENDPOINT = '/employees';

export const employeeService = {
  getEmployees(params: EmployeeListParams = {}) {
    return apiClient<EmployeeListResponse>(EMPLOYEE_ENDPOINT, {
      method: 'GET',
      params: {
        search: params.search,
        role: params.role,
        status: params.status,
        limit: params.limit,
        offset: params.offset,
      },
    });
  },

  getEmployeeById(employeeId: number) {
    return apiClient<Employee>(
      `${EMPLOYEE_ENDPOINT}/${employeeId}`,
      { method: 'GET' }
    );
  },

  createEmployee(data: EmployeeCreateRequest) {
    return apiClient<Employee>(EMPLOYEE_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateEmployeeStatus(
    employeeId: number,
    isActive: boolean
  ) {
    return apiClient<Employee>(
      `${EMPLOYEE_ENDPOINT}/${employeeId}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ is_active: isActive }),
      }
    );
  },

  updateEmployeeRole(
    employeeId: number,
    newRole: EmployeeRole
  ) {
    return apiClient<Employee>(
      `${EMPLOYEE_ENDPOINT}/${employeeId}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      }
    );
  },

  updateEmployeePassword(employeeId: number, password: string) {
    return apiClient<{ message: string }>(
      `${EMPLOYEE_ENDPOINT}/${employeeId}/password`,
      {
        method: 'PATCH',
        body: JSON.stringify({ password }),
      }
    );
  },
};
