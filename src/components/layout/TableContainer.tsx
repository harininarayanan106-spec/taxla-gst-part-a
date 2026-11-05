import { type ReactNode } from 'react';

export interface TableContainerProps {
  children: ReactNode;
}

export function TableContainer({ children }: TableContainerProps) {
  return (
    <div style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', background: 'var(--white)' }}>
      {children}
    </div>
  );
}

