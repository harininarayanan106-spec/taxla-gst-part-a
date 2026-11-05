export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const ENDPOINTS = {
  HEALTH: '/health',
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
  },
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
    REQUIREMENTS: (id: string) => `/applications/${id}/requirements`,
  },
  DOCUMENTS: {
    BASE: '/documents',
    QUEUE: '/documents/queue',
    OCR: '/documents/ocr',
  },
} as const;

