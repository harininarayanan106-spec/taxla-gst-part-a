
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, FileCheck, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { applications, getCustomer, getEmployee, getSnapshotsByApp } from '../../../data/mockData';

export function ReviewApproval() {
  const navigate = useNavigate();
  const app = applications[0];

  if (!app) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Review', to: '/review' }, { label: 'Approval' }]}
          title="Review & Approval"
        />
        <EmptyState
          icon={<ShieldCheck size={48} />}
          title="No Application for Review"
          description="There are currently no applications awaiting formal snapshot review and approval."
          action={<Button variant="primary" onClick={() => navigate('/review')}>Back to Review Queue</Button>}
        />
      </div>
    );
  }

  const customer = getCustomer(app.customerId);
  const reviewer = getEmployee(app.assignedTo) ?? {
    name: 'Unassigned',
  };
  const snapshots = getSnapshotsByApp(app.id);

  const checklist = [
    { label: 'All required fields completed', done: true },
    { label: 'All documents accepted', done: true },
    { label: 'Validation passed (no blocking errors)', done: true },
    { label: 'Payment verified', done: true },
    { label: 'Customer confirmation received', done: true },
    { label: 'Applicable declarations confirmed', done: true },
  ];

  return (
    <div>
      <PageHeader breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: app.ref, to: `/applications/${app.id}` }, { label: 'Review & Approval' }]} title="Review & Approval" subtitle="Evidence-based approval for application data snapshot." actions={<Button variant="secondary" icon={<ArrowLeft size={16} />}>Back to Application</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Approval summary */}
          <Card>
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>Approval Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Item label="Customer" value={customer.name} />
              <Item label="Application" value={app.ref} />
              <Item label="Service" value={app.service} />
              <Item label="Reviewer" value={reviewer.name} />
              <Item label="Validation" value={app.validationPassed ? 'Passed' : 'Failed'} />
              <Item label="Documents" value={app.documentsComplete ? 'Complete' : 'Incomplete'} />
            </div>
          </Card>

          {/* Checklist */}
          <Card pad={false}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><h3 style={{ fontSize: 15 }}>Review Checklist</h3></div>
            {checklist.map((item, i) => (
              <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <CheckCircle2 size={18} style={{ color: item.done ? 'var(--success)' : 'var(--text-muted)' }} />
                <span style={{ fontSize: 13, flex: 1 }}>{item.label}</span>
                {item.done ? <Badge variant="success" size="sm">Verified</Badge> : <Badge variant="warning" size="sm">Pending</Badge>}
                <Link to="/applications/a1" style={{ fontSize: 12, color: 'var(--orange-deep)' }}>View evidence</Link>
              </div>
            ))}
          </Card>

          {/* Snapshot history */}
          {snapshots.length > 0 && (
            <Card pad={false}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><h3 style={{ fontSize: 15 }}>Approved Snapshots</h3></div>
              {snapshots.map(s => (
                <div key={s.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <FileCheck size={18} style={{ color: 'var(--success)' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>Snapshot {s.version}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Approved by {s.approver} · {s.approvedAt.slice(0, 10)} · {s.dataVersion}</div>
                  </div>
                  <Button variant="ghost" size="sm">Inspect</Button>
                </div>
              ))}
            </Card>
          )}
        </div>

        {/* Decision panel */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <ShieldCheck size={18} style={{ color: 'var(--success)' }} />
            <h3 style={{ fontSize: 14 }}>Decision</h3>
          </div>
          <div style={{ padding: 12, background: 'var(--success-bg)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--success)', marginBottom: 16 }}>
            All checks passed. Approval is available.
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Approving creates an immutable Approved Snapshot containing the exact approved data version. Changes after approval require revalidation and reapproval.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Button variant="primary" block>Approve Application Data</Button>
            <Button variant="secondary" block>Request Changes</Button>
            <Button variant="ghost" block>Reject with Reason</Button>
            <Button variant="ghost" block>Return to Customer</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return <div><div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>{label}</div><div style={{ fontSize: 13, fontWeight: 500 }}>{value}</div></div>;
}
