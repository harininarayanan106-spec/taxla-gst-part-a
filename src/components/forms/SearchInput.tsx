import '@/styles/components.css';

export interface SearchInputProps {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchInput({ placeholder = 'Search…', value, onChange }: SearchInputProps) {
  return (
    <input
      className="input"
      style={{ height: 36, maxWidth: 280 }}
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  );
}

