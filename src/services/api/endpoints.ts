
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const ENDPOINTS = {
  HEALTH: '/health',

  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    CHANGE_PASSWORD: '/auth/change-password',
    ME: '/auth/me',
  },

  DASHBOARD: {
    METRICS: '/dashboard/metrics',
  },

  SERVICES: '/services',

  MSME: {
    BASE: '/msme',
    READINESS: '/msme/readiness',
    APPLICATIONS: '/msme/applications',
  },

  GST: {
    BASE: '/gst',
    REGISTRATION: '/gst/registration',
    FILING: '/gst/filing',
  },

  CRM: {
    LEADS: '/crm/leads',
    CUSTOMERS: '/crm/customers',
    FOLLOW_UPS: '/crm/follow-ups',
  },

  APPLICATIONS: {
    BASE: '/applications',
    BY_ID: (id: number) => `/applications/${id}`,
    REQUIREMENTS: (id: number) => `/applications/${id}/requirements`,
  },

  DOCUMENTS: {
    BASE: '/documents',
    QUEUE: '/documents/queue',
    OCR: '/documents/ocr',
  },
  USER_APPROVALS: {
    PENDING: '/admin/user-approvals/pending',
    APPROVE: (userId: number) =>
      `/admin/user-approvals/${userId}/approve`,
    REJECT: (userId: number) =>
      `/admin/user-approvals/${userId}/reject`,
  },

  ROLES: {
    BASE: '/roles',
    BY_ID: (roleId: number) => `/roles/${roleId}`,
  },

  GROUPS: {
    BASE: '/groups/',
    AVAILABLE_USERS: '/groups/available-users',
    BY_ID: (groupId: number) => `/groups/${groupId}`,
    MEMBERS: (groupId: number) => `/groups/${groupId}/members`,
    MEMBER: (groupId: number, userId: number) =>
      `/groups/${groupId}/members/${userId}`,
    TASKS: (groupId: number) => `/groups/${groupId}/tasks`,
    TASK: (groupId: number, taskId: number) =>
      `/groups/${groupId}/tasks/${taskId}`,
    TASK_STATUS: (groupId: number, taskId: number) =>
      `/groups/${groupId}/tasks/${taskId}/status`,
    TASK_ASSIGNEE: (groupId: number, taskId: number) =>
      `/groups/${groupId}/tasks/${taskId}/assignee`,
  },

  WORKFLOWS: {
    START: (appId: number) => `/applications/${appId}/workflows/start`,
    RESUME: (appId: number) => `/applications/${appId}/workflows/resume`,
    BY_APPLICATION: (appId: number) => `/applications/${appId}/workflows`,
    CANCEL: (runId: number) => `/workflows/runs/${runId}/cancel`,
    PENDING_CHECKPOINTS: '/workflows/checkpoints/pending',
    RESOLVE_CHECKPOINT: (checkpointId: number) => `/workflows/checkpoints/${checkpointId}/resolve`,
  },
} as const;
