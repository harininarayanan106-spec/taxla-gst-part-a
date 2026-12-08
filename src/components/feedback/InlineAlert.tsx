import { type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

export const SAVE_FAILED_MESSAGE = "Couldn't save, please try again.";

export interface InlineAlertProps {
  children: ReactNode;
  action?: ReactNode;
}

/** Inline error banner for failed saves and loads. Announced to screen readers. */
export function InlineAlert({ children, action }: InlineAlertProps) {
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 12px',
        borderRadius: 'var(--radius-md)',
        background: 'var(--error-bg)',
        border: '1px solid var(--error-border)',
        color: 'var(--error)',
        fontSize: 13,
      }}
    >
      <AlertCircle size={16} style={{ flexShrink: 0 }} />
      <span style={{ flex: 1 }}>{children}</span>
      {action}
    </div>
  );
}
