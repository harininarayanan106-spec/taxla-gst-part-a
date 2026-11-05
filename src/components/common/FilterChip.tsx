import '@/styles/components.css';

export interface FilterChipProps {
  label: string;
  onRemove?: () => void;
}

export function FilterChip({ label, onRemove }: FilterChipProps) {
  return (
    <span className="badge badge-orange" style={{ height: 26, padding: '0 8px', fontSize: 12 }}>
      {label}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          style={{ background: 'none', border: 'none', padding: 0, marginLeft: 4, color: 'var(--orange-deep)', cursor: 'pointer' }}
        >
          ×
        </button>
      )}
    </span>
  );
}

