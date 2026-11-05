import { CheckCircle2, Clock, Settings } from 'lucide-react';
import { Card, PageHeader, Badge, Button } from '@/components';
import { services } from '@/data/mockData';

export function ServiceUdyam() {
  const service = services.find(s => s.code === 'udyam')!;
  const readiness = [
    { label: 'Requirements configuration', status: 'verified' },
    { label: 'Validation rules', status: 'verified' },
    { label: 'Document categories', status: 'verified' },
    { label: 'Review policy', status: 'verified' },
    { label: 'Workflow version (v2.1)', status: 'verified' },
    { label: 'Authorised execution route', status: 'verified' },
    { label: 'Human checkpoints configured', status: 'verified' },
    { label: 'Outcome verification', status: 'verified' },
    { label: 'Error recovery procedures', status: 'needs_review' },
    { label: 'Testing evidence', status: 'verified' },
  ];
  const statusMap: Record<string, 'success' | 'warning'> = { verified: 'success', needs_review: 'warning' };

  return (
    <div>
      <PageHeader title="MSME / Udyam Registration" subtitle="Service configuration, requirements, and readiness." breadcrumbs={[{ label: 'Services', to: '/services' }, { label: 'MSME / Udyam' }]} actions={<><Button variant="secondary" icon={<Settings size={16} />}>Configure</Button><Button variant="primary">Open Applications</Button></>} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <Card>
          <h3 style={{ fontSize: 15, marginBottom: 8 }}>Service Description</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{service.description}</p>
          <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>Status: <Badge variant="success">Enabled</Badge></div>
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>Capabilities</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {service.capabilities.map(c => <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><CheckCircle2 size={14} style={{ color: 'var(--success)' }} />{c}</div>)}
          </div>
        </Card>
      </div>

      <Card pad={false}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><h3 style={{ fontSize: 15 }}>Readiness Checklist</h3></div>
        {readiness.map(r => (
          <div key={r.label} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
            {r.status === 'verified' ? <CheckCircle2 size={18} style={{ color: 'var(--success)' }} /> : <Clock size={18} style={{ color: 'var(--warning)' }} />}
            <span style={{ fontSize: 13, flex: 1 }}>{r.label}</span>
            <Badge variant={statusMap[r.status]} size="sm">{r.status.replace(/_/g, ' ')}</Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}
