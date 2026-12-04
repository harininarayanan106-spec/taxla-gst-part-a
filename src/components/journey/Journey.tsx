import { type ReactNode } from 'react';
import { Check, Lock, ArrowRight } from 'lucide-react';
import '@/styles/components.css';

/**
 * Shared "journey" building blocks used by every service workspace (MSME, GST, ...).
 *
 *  JourneyStepper  – the numbered process strip; each step can open the matching tab.
 *  NextActionCard  – ONE clear instruction: what to do now, why, and the button to do it.
 *  StatTile        – a number with a label; clickable when it leads to a filtered list.
 */

export type JourneyStatus = 'done' | 'current' | 'todo' | 'blocked';

export interface JourneyStep {
  key: string;
  label: string;
  hint?: string;
  status: JourneyStatus;
}

export function JourneyStepper({
  steps,
  active,
  onSelect,
}: {
  steps: JourneyStep[];
  active?: string;
  onSelect?: (key: string) => void;
}) {
  return (
    <ol className="journey">
      {steps.map((s, i) => {
        const clickable = !!onSelect;
        return (
          <li
            key={s.key}
            className={`journey-step is-${s.status} ${active === s.key ? 'is-active' : ''} ${clickable ? 'is-clickable' : ''}`}
            onClick={clickable ? () => onSelect!(s.key) : undefined}
            role={clickable ? 'button' : undefined}
            tabIndex={clickable ? 0 : undefined}
            onKeyDown={clickable ? e => (e.key === 'Enter' || e.key === ' ') && onSelect!(s.key) : undefined}
          >
            <span className="journey-dot">
              {s.status === 'done' ? <Check size={14} /> : s.status === 'blocked' ? <Lock size={12} /> : i + 1}
            </span>
            <span className="journey-text">
              <span className="journey-label">{s.label}</span>
              {s.hint && <span className="journey-hint">{s.hint}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export type ActionTone = 'action' | 'waiting' | 'success' | 'danger';

export function NextActionCard({
  tone = 'action',
  eyebrow = 'Next step',
  title,
  reason,
  actionLabel,
  onAction,
  actionDisabled,
  secondary,
  icon,
}: {
  tone?: ActionTone;
  eyebrow?: string;
  title: string;
  reason?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  actionDisabled?: boolean;
  secondary?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className={`next-action tone-${tone}`}>
      {icon && <div className="next-action-icon">{icon}</div>}
      <div className="next-action-body">
        <div className="next-action-eyebrow">{eyebrow}</div>
        <div className="next-action-title">{title}</div>
        {reason && <div className="next-action-reason">{reason}</div>}
      </div>
      {(actionLabel || secondary) && (
        <div className="next-action-cta">
          {secondary}
          {actionLabel && (
            <button type="button" className="btn btn-primary" onClick={onAction} disabled={actionDisabled}>
              {actionLabel} <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = 'neutral',
  onClick,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: 'neutral' | 'warning' | 'error' | 'success';
  onClick?: () => void;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} className={`stat-tile tone-${tone} ${onClick ? 'is-clickable' : ''}`} onClick={onClick}>
      <span className="stat-tile-label">{label}</span>
      <span className="stat-tile-value">{value}</span>
      {hint && <span className="stat-tile-hint">{hint}</span>}
      {onClick && <ArrowRight size={14} className="stat-tile-arrow" />}
    </Tag>
  );
}

/** Small titled section used inside tabs so every tab reads the same way. */
export function Section({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="ws-section">
      <header className="ws-section-head">
        <div>
          <h3 className="ws-section-title">{title}</h3>
          {description && <p className="ws-section-desc">{description}</p>}
        </div>
        {actions && <div className="ws-section-actions">{actions}</div>}
      </header>
      {children}
    </section>
  );
}
