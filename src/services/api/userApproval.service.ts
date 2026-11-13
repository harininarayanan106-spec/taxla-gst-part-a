
import { apiClient } from './api-client';
import { ENDPOINTS } from './endpoints';

export interface PendingUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  created_at: string | null;
}

export interface PendingUserListResponse {
  total: number;
  users: PendingUser[];
}

export interface UserApprovalResponse {
  message: string;
  user_id: number;
  status: string;
}

export const userApprovalService = {
  getPendingUsers: async (): Promise<PendingUserListResponse> => {
    return apiClient<PendingUserListResponse>(
      ENDPOINTS.USER_APPROVALS.PENDING
    );
  },

  approveUser: async (
    userId: number
  ): Promise<UserApprovalResponse> => {
    return apiClient<UserApprovalResponse>(
      ENDPOINTS.USER_APPROVALS.APPROVE(userId),
      {
        method: 'PUT',
      }
    );
  },

  rejectUser: async (
    userId: number
  ): Promise<UserApprovalResponse> => {
    return apiClient<UserApprovalResponse>(
      ENDPOINTS.USER_APPROVALS.REJECT(userId),
      {
        method: 'DELETE',
      }
    );
  },
};

export default userApprovalService;
