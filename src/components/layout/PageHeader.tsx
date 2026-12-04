import { type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  /** Show a "Back" link. true = previous page (or the parent page); a string = where to go when there is no history. */
  back?: boolean | string;
}

export function PageHeader({ title, subtitle, breadcrumbs, actions, back }: PageHeaderProps) {
  const navigate = useNavigate();
  const goBack = () => {
    // Use browser history when the user came from inside the app; otherwise go to the parent page.
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else if (typeof back === 'string') navigate(back);
    else navigate('..', { relative: 'path' });
  };
  return (
    <div style={{ marginBottom: 24 }}>
      {back && (
        <button type="button" className="page-back" onClick={goBack}>
          <ArrowLeft size={14} /> Back
        </button>
      )}
      {breadcrumbs && (
        <nav style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
          {breadcrumbs.map((b, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {b.to ? <Link to={b.to} style={{ color: 'var(--text-secondary)' }}>{b.label}</Link> : <span>{b.label}</span>}
              {i < breadcrumbs.length - 1 && <span style={{ color: 'var(--text-muted)' }}>/</span>}
            </span>
          ))}
        </nav>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600 }}>{title}</h1>
          {subtitle && <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>{subtitle}</p>}
        </div>
        {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>{actions}</div>}
      </div>
    </div>
  );
}

