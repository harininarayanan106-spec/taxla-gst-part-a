import { type ReactNode } from 'react';
import '@/styles/components.css';

export type BadgeVariant = 'orange' | 'success' | 'warning' | 'error' | 'info' | 'neutral';

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'neutral', dot, size = 'md' }: BadgeProps) {
  return (
    <span className={`badge badge-${variant} ${size === 'sm' ? 'badge-sm' : ''}`}>
      {dot && <span className="badge-dot" style={{ background: `var(--${variant === 'orange' ? 'orange' : variant})` }} />}
      {children}
    </span>
  );
}

export interface StatusBadgeProps {
  status: string;
  map: Record<string, BadgeVariant>;
}

export function StatusBadge({ status, map }: StatusBadgeProps) {
  const variant = map[status] ?? 'neutral';
  return <Badge variant={variant}>{status}</Badge>;
}

