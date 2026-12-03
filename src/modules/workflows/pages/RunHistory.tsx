import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, Badge, TableContainer } from '../../../components/ui';
import { workflowService, TERMINAL_STATUSES, type WorkflowRunOut } from '../../../services/api/workflow.service';
import { RUN_STATUS_BADGE, RUN_STATUS_LABEL, errorHelp } from '../constants/errorCodes';

export function RunHistory() {
  const [runs, setRuns] = useState<WorkflowRunOut[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workflowService.listRuns(TERMINAL_STATUSES, 300)
      .then(setRuns)
      .catch(err => console.error('Failed to load run history', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Run History" subtitle="Finished, failed and reconciled filings." breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'History' }]} />
      <TableContainer>
        <table className="table">
          <thead><tr><th>Run</th><th>Application</th><th>Mode</th><th>Result</th><th>Reason</th><th>Finished</th></tr></thead>
          <tbody>
            {runs.map(r => (
              <tr key={r.id}>
                <td><Link to={`/workflows/runs/${r.id}`} style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{r.run_reference}</Link></td>
                <td><Link to={`/applications/${r.application_id}`}>#{r.application_id}</Link></td>
                <td>{r.mode}</td>
                <td><Badge variant={RUN_STATUS_BADGE[r.status] || 'neutral'} size="sm">{RUN_STATUS_LABEL[r.status] || r.status}</Badge></td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {r.status === 'completed' ? '—' : errorHelp(r.error_details?.error_code).title}
                </td>
                <td style={{ fontSize: 12 }}>{r.completed_at ? new Date(r.completed_at).toLocaleString() : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && runs.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No finished runs yet.</div>}
      </TableContainer>
    </div>
  );
}
