import { type ReactNode } from 'react';
import { hasAll, type Permission } from '@/services/api/permissions';

interface CanProps {
  /** One permission or a list (ALL required). */
  permission: Permission | string | (Permission | string)[];
  children: ReactNode;
  /** Rendered when the user lacks the permission (default: nothing). */
  fallback?: ReactNode;
}

/** UI gate. The backend re-checks every permission; this only hides controls that would 403. */
export function Can({ permission, children, fallback = null }: CanProps) {
  const perms = Array.isArray(permission) ? permission : [permission];
  return <>{hasAll(perms) ? children : fallback}</>;
}

export function useCan(permission: Permission | string | (Permission | string)[]): boolean {
  return hasAll(Array.isArray(permission) ? permission : [permission]);
}
