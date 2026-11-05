import { type ReactNode } from 'react';

export interface FieldProps {
  label: string;
  required?: boolean;
  children: ReactNode;
  helper?: string;
  error?: string;
}

export function Field({
  label,
  required,
  children,
  helper,
  error,
}: FieldProps) {
  return (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
        {label}{required && <span style={{ color: 'var(--error)' }}>*</span>}
      </label>
      {children}
      {helper && !error && <div style={{ marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>{helper}</div>}
      {error && <div style={{ marginTop: 4, fontSize: 12, color: 'var(--error)' }}>{error}</div>}
    </div>
  );
}

