import { type ReactNode } from 'react';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-secondary)' }}>
      {icon && <div style={{ marginBottom: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'center' }}>{icon}</div>}
      <h3 style={{ fontSize: 16, color: 'var(--text-primary)', marginBottom: 4 }}>{title}</h3>
      {description && <p style={{ fontSize: 13, maxWidth: 400, margin: '0 auto 16px' }}>{description}</p>}
      {action}
    </div>
  );
}

