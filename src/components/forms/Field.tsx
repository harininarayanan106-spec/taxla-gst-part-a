import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { useFieldSource } from './FieldSourceContext';

export interface FieldProps {
  label: string;
  required?: boolean;
  children: ReactNode;
  helper?: string;
  error?: string;
}

/**
 * Optional: errors to show on fields, keyed by the field's label, plus the label to scroll to.
 * Lets a page (e.g. the application form) mark fields that failed validation without
 * changing every form field.
 */
export const FieldIssuesContext = createContext<{ issues: Record<string, string>; focus?: string | null }>({ issues: {} });

export function Field({
  label,
  required,
  children,
  helper,
  error,
}: FieldProps) {
  const ctx = useContext(FieldIssuesContext);
  const source = useFieldSource(label);
  const shownError = error ?? ctx.issues[label];
  const isFocus = !!ctx.focus && ctx.focus === label;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFocus || !ref.current) return;
    ref.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const el = ref.current.querySelector<HTMLElement>('input, select, textarea');
    el?.focus({ preventScroll: true });
  }, [isFocus]);

  return (
    <div ref={ref} className={shownError ? `field-has-error ${isFocus ? 'is-focus' : ''}` : undefined}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6, fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
        {label}{required && <span style={{ color: 'var(--error)' }}>*</span>}
        {source.info && (
          <button type="button" className={`dx-src ${source.info.attention ? 'is-attention' : ''}`} title={source.info.title}
            onClick={() => source.open?.(label)}>
            {source.info.text}
          </button>
        )}
      </label>
      {children}
      {helper && !shownError && <div style={{ marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>{helper}</div>}
      {shownError && <div style={{ marginTop: 4, fontSize: 12, color: 'var(--error)' }}>{shownError}</div>}
    </div>
  );
}
