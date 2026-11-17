import { apiClient } from '@/services/api/api-client';
import { ENDPOINTS } from '@/services/api/endpoints';
import type { TaskCreatePayload, TaskRecord, TaskUpdatePayload, TaskStatus } from '../types/tasks';

export const tasksService = {
  list(groupId: number): Promise<TaskRecord[]> {
    return apiClient<TaskRecord[]>(ENDPOINTS.GROUPS.TASKS(groupId));
  },
  get(groupId: number, taskId: number): Promise<TaskRecord> {
    return apiClient<TaskRecord>(ENDPOINTS.GROUPS.TASK(groupId, taskId));
  },
  create(groupId: number, payload: TaskCreatePayload): Promise<TaskRecord> {
    return apiClient<TaskRecord>(ENDPOINTS.GROUPS.TASKS(groupId), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  update(groupId: number, taskId: number, payload: TaskUpdatePayload): Promise<TaskRecord> {
    return apiClient<TaskRecord>(ENDPOINTS.GROUPS.TASK(groupId, taskId), {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  updateAssignee(groupId: number, taskId: number, assignedTo: number | null): Promise<TaskRecord> {
    return apiClient<TaskRecord>(ENDPOINTS.GROUPS.TASK_ASSIGNEE(groupId, taskId), {
      method: 'PATCH',
      body: JSON.stringify({ assigned_to: assignedTo }),
    });
  },
  updateStatus(groupId: number, taskId: number, status: TaskStatus): Promise<TaskRecord> {
    return apiClient<TaskRecord>(ENDPOINTS.GROUPS.TASK_STATUS(groupId, taskId), {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
  remove(groupId: number, taskId: number): Promise<{ message: string; task_id: number }> {
    return apiClient(ENDPOINTS.GROUPS.TASK(groupId, taskId), { method: 'DELETE' });
  },
};
