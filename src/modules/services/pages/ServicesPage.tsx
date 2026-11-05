import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Building2 } from 'lucide-react';
import { Card, PageHeader, Badge, Button } from '../../../components/ui';
import { services } from '../../../data/mockData';
import { ENABLE_MSME_UDYAM } from '../../../config/features';

const statusMap: Record<string, 'success' | 'warning' | 'neutral'> = { enabled: 'success', planned: 'warning', not_configured: 'neutral' };

export function ServicesPage() {
  return (
    <div>
      <PageHeader title="Service Catalogue" subtitle="Configure and manage statutory services available on the platform." breadcrumbs={[{ label: 'Services' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
        {services.map(s => (
          <Card key={s.code}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: s.status === 'enabled' ? 'var(--orange-tint)' : 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={22} style={{ color: s.status === 'enabled' ? 'var(--orange-deep)' : 'var(--text-muted)' }} />
              </div>
              <Badge variant={statusMap[s.status]}>{s.status === 'enabled' ? 'Enabled' : s.status === 'planned' ? 'Planned' : 'Not Configured'}</Badge>
            </div>
            <h3 style={{ fontSize: 15, marginBottom: 4 }}>{s.name}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>{s.description}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
              {s.capabilities.map(c => <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}><CheckCircle2 size={14} style={{ color: s.status === 'enabled' ? 'var(--success)' : 'var(--text-muted)' }} />{c}</div>)}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {s.status === 'enabled' && (s.code !== 'udyam' || ENABLE_MSME_UDYAM) ? (
                <>
                  <Link to={`/services/${s.code}`}><Button variant="primary" size="sm">Open Workspace</Button></Link>
                  <Button variant="ghost" size="sm">Configure</Button>
                </>
              ) : (
                <Button variant="secondary" size="sm" disabled>Service Not Ready</Button>
              )}
            </div>
            {s.status !== 'enabled' && (
              <div style={{ marginTop: 12, padding: 10, background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--warning)' }}>
                <AlertTriangle size={14} style={{ display: 'inline', marginRight: 4 }} />
                This service requires configuration, testing, and approval before it can be enabled.
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
