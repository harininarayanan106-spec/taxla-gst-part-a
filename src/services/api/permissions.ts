import { getTokenClaims } from './interceptors';

/** Mirrors app/core/permissions.py on the backend. UI gating only — the API enforces. */
export const PERMS = {
  APPLICATIONS_READ: 'applications.read',
  APPLICATIONS_CREATE: 'applications.create',
  APPLICATIONS_UPDATE: 'applications.update',
  APPLICATIONS_APPROVE: 'applications.approve',
  APPLICATIONS_CANCEL: 'applications.cancel',
  REQUIREMENTS_EDIT: 'requirements.edit',
  REQUIREMENTS_VALIDATE: 'requirements.validate',
  DOCUMENTS_READ: 'documents.read',
  DOCUMENTS_UPLOAD: 'documents.upload',
  DOCUMENTS_DOWNLOAD: 'documents.download',
  DOCUMENTS_DELETE: 'documents.delete',
  INTELLIGENCE_REVIEW: 'intelligence.review',
  PAYMENTS_READ: 'payments.read',
  PAYMENTS_CREATE: 'payments.create',
  WORKFLOWS_READ: 'workflows.read',
  WORKFLOWS_EXECUTE: 'workflows.execute',
  WORKFLOWS_EXECUTE_LIVE: 'workflows.execute_live',
  WORKFLOWS_CANCEL: 'workflows.cancel',
  WORKFLOWS_RESUME: 'workflows.resume',
  WORKFLOWS_PAUSE: 'workflows.pause',
  CHECKPOINTS_RESOLVE: 'checkpoints.resolve',
  AUTOMATION_ADMIN: 'automation.admin',
  CERTIFICATES_DOWNLOAD: 'certificates.download',
  AUDIT_READ: 'audit.read',
  USERS_MANAGE: 'users.manage',
} as const;

export type Permission = (typeof PERMS)[keyof typeof PERMS];

export function hasPermission(perm: Permission | string): boolean {
  const claims = getTokenClaims();
  if (claims.role === 'admin') return true;
  return Array.isArray(claims.permissions) && claims.permissions.includes(perm);
}

export function hasAll(perms: (Permission | string)[]): boolean {
  return perms.every(hasPermission);
}
