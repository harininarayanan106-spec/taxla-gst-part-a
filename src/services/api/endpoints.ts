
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
} as const;
