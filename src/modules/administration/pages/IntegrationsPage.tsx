import { Card, PageHeader, Badge, Button } from '../../../components/ui';
import { MessageSquare, CreditCard, Database, Workflow, Cloud } from 'lucide-react';

const integrations = [
  { name: 'WhatsApp Business', purpose: 'Customer messaging and enquiry capture', status: 'connected', icon: <MessageSquare size={20} />, health: 'Healthy · Last checked 2 min ago' },
  { name: 'Razorpay Payment Gateway', purpose: 'Customer payment processing', status: 'connected', icon: <CreditCard size={20} />, health: 'Healthy · Last checked 5 min ago' },
  { name: 'Document Storage', purpose: 'Secure file storage for documents', status: 'connected', icon: <Cloud size={20} />, health: 'Healthy · Last checked 1 min ago' },
  { name: 'AI Document Intelligence', purpose: 'OCR and field extraction', status: 'connected', icon: <Database size={20} />, health: 'Degraded · Last checked 12 min ago' },
  { name: 'Background Workflow Worker', purpose: 'Permitted automation execution', status: 'needs_attention', icon: <Workflow size={20} />, health: 'Worker heartbeat delayed' },
];

const statusMap: Record<string, 'success' | 'warning' | 'neutral'> = { connected: 'success', needs_attention: 'warning', not_connected: 'neutral' };

export function IntegrationsPage() {
  return (
    <div>
      <PageHeader title="Integrations" subtitle="Manage connected services and external integrations." breadcrumbs={[{ label: 'Administration' }, { label: 'Integrations' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {integrations.map(i => (
          <Card key={i.name}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: i.status === 'connected' ? 'var(--success-bg)' : 'var(--warning-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i.icon}</div>
              <Badge variant={statusMap[i.status]}>{i.status.replace(/_/g, ' ')}</Badge>
            </div>
            <h3 style={{ fontSize: 14 }}>{i.name}</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{i.purpose}</p>
            <div style={{ fontSize: 11, color: i.status === 'needs_attention' ? 'var(--warning)' : 'var(--text-muted)' }}>{i.health}</div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <Button variant="secondary" size="sm">Configure</Button>
              <Button variant="ghost" size="sm">Test Connection</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
