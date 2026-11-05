import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { workflowRuns, getApplication } from '../../../data/mockData';

export function FailureReconciliation() {
  const failed = workflowRuns.filter(w => w.status === 'failed' || w.status === 'outcome_unknown');

  return (
    <div>
      <PageHeader title="Failure Reconciliation" subtitle="Investigate uncertain and failed outcomes before retrying." breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Reconciliation' }]} />

      <div style={{ padding: 16, background: 'var(--error-bg)', border: '1px solid var(--error-border)', borderRadius: 'var(--radius-lg)', marginBottom: 20, display: 'flex', gap: 12 }}>
        <AlertCircle size={20} style={{ color: 'var(--error)' }} />
        <div><div style={{ fontWeight: 500, fontSize: 14, color: 'var(--error)' }}>Do not retry blindly</div><div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Each uncertain outcome must be reconciled with available evidence before a retry or continuation is authorised.</div></div>
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Run Ref</th><th>Application</th><th>Last Confirmed Step</th><th>Issue Summary</th><th>Category</th><th>Time</th><th>State</th><th></th></tr></thead>
          <tbody>
            {failed.map(r => {
              const app = getApplication(r.appId);
              return (
                <tr key={r.id}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{r.ref}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{app?.ref || '—'}</td>
                  <td>{r.step}</td>
                  <td style={{ fontSize: 12 }}>{r.checkpoint || r.status === 'outcome_unknown' ? 'Portal acknowledged but verification pending' : 'Portal authentication failed'}</td>
                  <td><Badge variant={r.status === 'outcome_unknown' ? 'error' : 'error'} size="sm">{r.status === 'outcome_unknown' ? 'External Outcome Uncertain' : 'Recoverable Failure'}</Badge></td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Recently</td>
                  <td><Badge variant="warning" size="sm">Pending reconciliation</Badge></td>
                  <td><Button variant="secondary" size="sm">Investigate</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {failed.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
              No failures to reconcile
            </div>
            <p style={{ fontSize: 13 }}>No uncertain portal outcomes or failed pipeline runs found.</p>
          </div>
        )}
      </TableContainer>
    </div>
  );
}
