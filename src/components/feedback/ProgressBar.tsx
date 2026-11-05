import '@/styles/components.css';

export interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className = '' }: ProgressBarProps) {
  return (
    <div style={{ height: 6, background: 'var(--surface-3)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }} className={className}>
      <div style={{ width: `${value}%`, height: '100%', background: value === 100 ? 'var(--success)' : 'var(--orange)', borderRadius: 'var(--radius-sm)', transition: 'width 0.3s' }} />
    </div>
  );
}

