import { type ReactNode, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import '@/styles/components.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  icon?: ReactNode;
  onClick?: (e?: any) => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  block,
  icon,
  onClick,
  type = 'button',
  disabled,
  className = '',
  style,
  title,
}: ButtonProps) {
  const cls = `btn btn-${variant} ${size === 'sm' ? 'btn-sm' : ''} ${size === 'lg' ? 'btn-lg' : ''} ${block ? 'btn-block' : ''} ${className}`;
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled} style={style} title={title}>
      {icon}{children}
    </button>
  );
}

export interface IconButtonProps {
  children: ReactNode;
  onClick?: () => void;
  size?: 'sm' | 'md';
  variant?: ButtonVariant;
  tip?: string;
  className?: string;
}

export function IconButton({
  children,
  onClick,
  size = 'md',
  variant = 'ghost',
  tip,
  className = '',
}: IconButtonProps) {
  const cls = `btn btn-${variant} btn-icon ${size === 'sm' ? 'btn-icon-sm' : ''} ${className}`;
  return (
    <button className={cls} onClick={onClick} {...(tip ? { 'data-tip': tip } : {})}>
      {children}
    </button>
  );
}

export interface LinkButtonProps {
  children: ReactNode;
  to: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  className?: string;
}

export function LinkButton({
  children,
  to,
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
}: LinkButtonProps) {
  const cls = `btn btn-${variant} ${size === 'sm' ? 'btn-sm' : ''} ${size === 'lg' ? 'btn-lg' : ''} ${className}`;
  return (
    <Link to={to} className={cls}>{icon}{children}</Link>
  );
}

