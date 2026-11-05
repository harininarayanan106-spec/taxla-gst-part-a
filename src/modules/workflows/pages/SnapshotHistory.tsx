import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileCheck, GitCompare } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { applications, getSnapshotsByApp, type ApprovedSnapshot } from '../../../data/mockData';

export function SnapshotHistory() {
  const navigate = useNavigate();
  const app = applications[0];
  const snapshots = app ? getSnapshotsByApp(app.id) : [];
  const [selected, setSelected] = useState<ApprovedSnapshot | undefined>(snapshots[0]);

  if (!app || snapshots.length === 0) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: 'Snapshots' }]}
          title="Approved Snapshot History"
          subtitle="Immutable approved data versions for execution and audit."
        />
        <EmptyState
          icon={<FileCheck size={48} />}
          title="No Approved Snapshots"
          description="Snapshots are created upon formal review approval of an application before execution."
          action={<Button variant="primary" onClick={() => navigate('/applications')}>Go to Applications</Button>}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: app.ref, to: `/applications/${app.id}` }, { label: 'Snapshots' }]}
        title="Approved Snapshot History"
        subtitle="Immutable approved data versions for execution and audit."
        actions={<Button variant="secondary" icon={<GitCompare size={16} />}>Compare Versions</Button>}
      />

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
          <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
            Snapshot data matches approved application {app.ref}.
          </div>
        </Card>
      </div>
    </div>
  );
}
