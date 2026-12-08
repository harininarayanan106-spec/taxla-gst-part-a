
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const ENDPOINTS = {
  HEALTH: '/health',

  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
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
    RUNS: '/workflows/runs',
    RUN: (runId: number) => `/workflows/runs/${runId}`,
    CANCEL: (runId: number) => `/workflows/runs/${runId}/cancel`,
    RETRY: (runId: number) => `/workflows/runs/${runId}/retry`,
    RECONCILE: (runId: number) => `/workflows/runs/${runId}/reconcile`,
    EVENTS: (runId: number) => `/workflows/runs/${runId}/events`,
    STREAM: '/workflows/stream',
    ARTIFACT: (artifactId: number) => `/workflows/artifacts/${artifactId}`,
    PENDING_CHECKPOINTS: '/workflows/checkpoints/pending',
    RESOLVE_CHECKPOINT: (checkpointId: number) => `/workflows/checkpoints/${checkpointId}/resolve`,
    COMPLETE_MANUAL: (runId: number) => `/workflows/runs/${runId}/complete-manual`,
    SESSIONS_MANUAL: '/workflows/sessions/manual',
    SESSIONS_ACTIVE: '/workflows/sessions/active',
    SESSIONS_CLOSE: '/workflows/sessions/close',
    SESSIONS_TERMINATE: '/workflows/sessions/terminate',
  },

  AUTOMATION: {
    CONFIG: '/automation/config',
    QUEUE: '/automation/queue',
    PRIORITY: (runId: number) => `/automation/runs/${runId}/priority`,
    BULK_START: '/automation/bulk-start',
    WORKERS: '/automation/workers',
    DRAIN: (workerId: string) => `/automation/workers/${encodeURIComponent(workerId)}/drain`,
    PORTALS: '/automation/portals',
    PORTAL: (code: string) => `/automation/portals/${code}`,
    CHECKPOINT_RULES: '/automation/checkpoint-rules',
    NOTIFICATIONS: '/automation/notifications',
  },

  AUDIT: {
    LOGS: '/audit-logs',
    VERIFY: '/audit-logs/verify-chain',
  },

  CERTIFICATES: {
    BY_APPLICATION: (appId: number) => `/applications/${appId}/certificates`,
    DOWNLOAD: (certId: number) => `/certificates/${certId}/download`,
    VERIFY: (certId: number) => `/certificates/${certId}/verify`,
  },

  UDYAM: {
    READINESS: '/msme/readiness',
    SUMMARY: '/msme/summary',
    CLASSIFY: '/msme/classify',
    APP_CLASSIFICATION: (appId: number) => `/msme/applications/${appId}/classification`,
    DUPLICATE_CHECK: '/msme/duplicate-check',
    NIC_SEARCH: '/msme/nic/search',
    APP_NIC: (appId: number) => `/msme/applications/${appId}/nic`,
    APP_NIC_SUGGEST: (appId: number) => `/msme/applications/${appId}/nic/suggest`,
    APP_NIC_DECISION: (appId: number, activityId: number) => `/msme/applications/${appId}/nic/${activityId}/decision`,
    CONSENTS: (appId: number) => `/msme/applications/${appId}/consents`,
  },

  DOCUMENT_INTEL: {
    UPLOAD: '/documents/upload',
    FILE: (docId: number) => `/documents/${docId}/file`,
    EXTRACT: (docId: number) => `/documents/${docId}/extract`,
    CANDIDATES: (docId: number) => `/documents/${docId}/candidates`,
    DECIDE: (candidateId: number, decision: 'accept' | 'reject') => `/documents/candidates/${candidateId}/${decision}`,
  },

  AUTOFILL: {
    VIEW: (appId: number) => `/applications/${appId}/autofill`,
    ACCEPT_HIGH: (appId: number) => `/applications/${appId}/autofill/accept-high`,
    APPLY_TO_FORM: (appId: number) => `/applications/${appId}/autofill/apply-to-form`,
    APPLY: (candidateId: number) => `/autofill/candidates/${candidateId}/apply`,
    REJECT: (candidateId: number) => `/autofill/candidates/${candidateId}/reject`,
    SOURCES: (appId: number) => `/applications/${appId}/requirements/sources`,
    EXTRACTION: (docId: number) => `/documents/${docId}/extraction`,
    PAGE: (docId: number, page: number) => `/documents/${docId}/pages/${page}`,
  },

  PAYMENTS: {
    LIST: (appId: number) => `/applications/${appId}/payments`,
    ORDER: (appId: number) => `/applications/${appId}/payments/order`,
    MANUAL: (appId: number) => `/applications/${appId}/payments/manual`,
  },
} as const;
