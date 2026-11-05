import { Link } from 'react-router-dom';
import { PageHeader, Badge, TableContainer } from '../../../components/ui';
import { workflowRuns, getApplication } from '../../../data/mockData';

export function RunHistory() {
  return (
    <div>
      <PageHeader title="Run History" subtitle="Searchable history of all automation runs." breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Run History' }]} />

      <TableContainer>
        <table className="table">
          <thead><tr><th>Run Ref</th><th>Application</th><th>Service</th><th>Started</th><th>Duration</th><th>Final State</th><th>Checkpoints</th><th></th></tr></thead>
          <tbody>
            {workflowRuns.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    No run history recorded
                  </div>
                  <div style={{ fontSize: 13 }}>
                    Completed and past automation runs will be archived and listed here.
                  </div>
                </td>
              </tr>
            ) : (
              workflowRuns.map(r => {
                const app = getApplication(r.appId);
                return (
                  <tr key={r.id} className="clickable" onClick={() => window.location.assign(`#/workflows/runs/${r.id}`)}>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{r.ref}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{app?.ref || '—'}</td>
                    <td>{r.service}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.started.slice(0, 10)}</td>
                    <td style={{ fontSize: 12 }}>15 min</td>
                    <td><Badge variant={r.status === 'completed' ? 'success' : r.status === 'failed' ? 'error' : 'warning'} size="sm">{r.status.replace(/_/g, ' ')}</Badge></td>
                    <td style={{ fontSize: 12 }}>{r.checkpoint ? 1 : 0}</td>
                    <td><Link to={`/workflows/runs/${r.id}`} style={{ fontSize: 12, color: 'var(--orange-deep)' }}>Details →</Link></td>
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
