import { Link } from 'react-router-dom';
import { Card, PageHeader, Badge, TableContainer } from '../../../components/ui';
import { workflowRuns, getApplication, getCustomer } from '../../../data/mockData';

const statusMap: Record<string, 'info' | 'warning' | 'error' | 'success'> = {
  running: 'info', waiting_human: 'warning', failed: 'error', outcome_unknown: 'error', completed: 'success'
};

export function WorkflowMonitor() {
  const summary = {
    running: workflowRuns.filter(w => w.status === 'running').length,
    waiting: workflowRuns.filter(w => w.status === 'waiting_human').length,
    failed: workflowRuns.filter(w => w.status === 'failed').length,
    unknown: workflowRuns.filter(w => w.status === 'outcome_unknown').length,
    completed: workflowRuns.filter(w => w.status === 'completed').length,
  };

  return (
    <div>
      <PageHeader title="Workflow Monitor" subtitle="Real-time view of automation runs and background workflows." breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Workflow Monitor' }]} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--info)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Running</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--info)' }}>{summary.running}</div></Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--warning)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Waiting Human</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--warning)' }}>{summary.waiting}</div></Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--error)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Failed</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--error)' }}>{summary.failed}</div></Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--error)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Outcome Unknown</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--error)' }}>{summary.unknown}</div></Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--success)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Completed</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--success)' }}>{summary.completed}</div></Card>
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Run Ref</th><th>Application</th><th>Service</th><th>Step</th><th>Status</th><th>Started</th><th>Last Progress</th><th>Retries</th><th></th></tr></thead>
          <tbody>
            {workflowRuns.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    No workflow runs active
                  </div>
                  <div style={{ fontSize: 13 }}>
                    Background automation runs and submission tasks will appear here in real time.
                  </div>
                </td>
              </tr>
            ) : (
              workflowRuns.map(r => {
                const app = getApplication(r.appId);
                const cust = getCustomer(app?.customerId);
                return (
                  <tr key={r.id} className="clickable" onClick={() => window.location.assign(`#/workflows/runs/${r.id}`)}>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{r.ref}</td>
                    <td><div style={{ fontSize: 12 }}>{app?.ref || '—'}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{cust.name}</div></td>
                    <td>{r.service}</td>
                    <td>{r.step}</td>
                    <td><Badge variant={statusMap[r.status]} size="sm">{r.status.replace(/_/g, ' ')}</Badge></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.started.slice(0, 10)}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.lastProgress.slice(0, 10)}</td>
                    <td>{r.retryCount}</td>
                    <td><Link to={`/workflows/runs/${r.id}`} style={{ fontSize: 12, color: 'var(--orange-deep)' }}>Open →</Link></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
