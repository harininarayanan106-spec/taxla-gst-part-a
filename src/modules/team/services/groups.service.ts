import { apiClient } from '@/services/api/api-client';
import { ENDPOINTS } from '@/services/api/endpoints';
import type {
  AvailableUser,
  GroupCreatePayload,
  GroupMemberAddPayload,
  GroupRecord,
  GroupUpdatePayload,
} from '../types/groups';

export const groupsService = {
  list(): Promise<GroupRecord[]> {
    return apiClient<GroupRecord[]>(ENDPOINTS.GROUPS.BASE);
  },
  get(groupId: number): Promise<GroupRecord> {
    return apiClient<GroupRecord>(ENDPOINTS.GROUPS.BY_ID(groupId));
  },
  create(payload: GroupCreatePayload): Promise<GroupRecord> {
    return apiClient<GroupRecord>(ENDPOINTS.GROUPS.BASE, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(groupId: number, payload: GroupUpdatePayload): Promise<GroupRecord> {
    return apiClient<GroupRecord>(ENDPOINTS.GROUPS.BY_ID(groupId), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  remove(groupId: number): Promise<{ message: string }> {
    return apiClient(ENDPOINTS.GROUPS.BY_ID(groupId), { method: 'DELETE' });
  },
  availableUsers(search?: string): Promise<AvailableUser[]> {
    return apiClient<AvailableUser[]>(ENDPOINTS.GROUPS.AVAILABLE_USERS, {
      params: { search, limit: 200 },
    });
  },
  addMembers(groupId: number, payload: GroupMemberAddPayload): Promise<{ message: string; added_count: number }> {
    return apiClient(ENDPOINTS.GROUPS.MEMBERS(groupId), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  removeMember(groupId: number, userId: number): Promise<{ message: string }> {
    return apiClient(ENDPOINTS.GROUPS.MEMBER(groupId, userId), { method: 'DELETE' });
  },
};
