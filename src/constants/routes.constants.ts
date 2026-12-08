// Single source of truth for admin route paths.
// The router, sidebar and profile menu all read from here so links can't drift from routes.
export const ADMIN_ROUTES = {
  USER_REQUESTS: '/admin/user-requests',
  EMPLOYEE_MANAGEMENT: '/admin/employee-management',
  INTEGRATIONS: '/admin/integrations',
  USERS: '/admin/users',
  SETTINGS: '/admin/organization',
  SECURITY: '/admin/security',
  AUDIT_LOGS: '/admin/audit-logs',
} as const;
