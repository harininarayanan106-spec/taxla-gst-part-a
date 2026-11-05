import { type ReactNode, type CSSProperties } from 'react';
import '@/styles/components.css';

export interface CardProps {
  children: ReactNode;
  className?: string;
  pad?: boolean;
  style?: CSSProperties;
}

export function Card({ children, className = '', pad = true, style }: CardProps) {
  return <div className={`card ${pad ? 'card-pad' : ''} ${className}`} style={style}>{children}</div>;
}

