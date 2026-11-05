import { FileCheck, GitCompare } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../../../components/ui';
import { useState } from 'react';
import { getSnapshotsByApp, getApplication, type ApprovedSnapshot } from '../../../data/mockData';

export function SnapshotHistory() {
  const app = getApplication('a1');
  const snapshots = getSnapshotsByApp(app.id);
  const [selected, setSelected] = useState<ApprovedSnapshot | undefined>(snapshots[0]);

  return (
    <div>
      <PageHeader breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: app.ref, to: `/applications/${app.id}` }, { label: 'Snapshots' }]} title="Approved Snapshot History" subtitle="Immutable approved data versions for execution and audit." actions={<Button variant="secondary" icon={<GitCompare size={16} />}>Compare Versions</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24 }}>
        <Card pad={false}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13 }}>Versions</div>
          {snapshots.map(s => (
            <div key={s.id} style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', cursor: 'pointer', background: selected?.id === s.id ? 'var(--orange-tint)' : 'transparent' }} onClick={() => setSelected(s)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileCheck size={16} style={{ color: 'var(--success)' }} />
                <span style={{ fontSize: 13, fontWeight: 500 }}>{s.version}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s.approvedAt.slice(0, 10)} · {s.approver}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.dataVersion}</div>
            </div>
          ))}
        </Card>

        <Card>
          <h3 style={{ fontSize: 15, marginBottom: 4 }}>Snapshot {selected?.version}</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>Read-only approved data — immutable once created.</p>
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <Badge variant="success">Approved</Badge>
            <Badge variant="neutral" size="sm">{selected?.dataVersion}</Badge>
            <Badge variant="neutral" size="sm">Approved by {selected?.approver}</Badge>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {Object.entries({ 'Enterprise Name': 'Patel Fabrications', 'Type': 'Proprietorship', 'Authorised Person': 'Suresh Kumar Patel', 'Aadhaar': 'XXXX-XXXX-7842', 'PAN': 'ABCPP1234K', 'Address': 'Ahmedabad, Gujarat', 'Bank Account': '30294857120', 'IFSC': 'SBIN0001432', 'NIC Code': '28112', 'Category': 'Micro' }).map(([k, v]) => (
              <div key={k} style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{k}</div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: 12, background: 'var(--info-bg)', border: '1px solid var(--info-border)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--info)' }}>
            A newer draft (rev-15) differs from this approved version. Material changes require revalidation and reapproval before execution.
          </div>
        </Card>
      </div>
    </div>
  );
}
