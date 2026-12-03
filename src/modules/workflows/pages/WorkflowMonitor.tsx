import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, PageHeader, Badge, TableContainer } from '../../../components/ui';
import { workflowService, type WorkflowRunOut } from '../../../services/api/workflow.service';
import { useRunStream } from '../../../hooks/useRunStream';
import { RUN_STATUS_BADGE, RUN_STATUS_LABEL } from '../constants/errorCodes';

export function WorkflowMonitor() {
  const [runs, setRuns] = useState<WorkflowRunOut[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRuns = useCallback(async () => {
    try {
      setRuns(await workflowService.listRuns(undefined, 200));
    } catch (err) {
      console.error('Failed to load workflow runs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRuns();
    const interval = setInterval(fetchRuns, 15000);
    return () => clearInterval(interval);
  }, [fetchRuns]);

  useRunStream(ev => {
    if (ev.type.startsWith('RUN_') || ev.type.startsWith('CHECKPOINT_')) fetchRuns();
  });

  const count = (s: string) => runs.filter(w => w.status === s).length;
  const tiles = [
    { label: 'Queued', value: count('queued'), color: 'var(--text-muted)' },
    { label: 'Running', value: count('running'), color: 'var(--info)' },
    { label: 'Waiting for operator', value: count('waiting_human'), color: 'var(--warning)' },
    { label: 'Outcome unknown', value: count('outcome_unknown'), color: 'var(--warning)' },
    { label: 'Failed', value: count('failed'), color: 'var(--error)' },
    { label: 'Completed', value: count('completed'), color: 'var(--success)' },
  ];

  return (
    <div>
      <PageHeader
        title="Workflow Monitor"
        subtitle="All statutory filing runs for your organization (live)."
        breadcrumbs={[{ label: 'Automation' }, { label: 'Workflow Monitor' }]}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 20 }}>
        {tiles.map(t => (
          <Card key={t.label}>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: t.color }}>{t.value}</div>
          </Card>
        ))}
      </div>

      <TableContainer>
        <table className="table">
          <thead>
            <tr><th>Run</th><th>Application</th><th>Mode</th><th>Current step</th><th>Status</th><th>Started</th></tr>
          </thead>
          <tbody>
            {runs.map(r => (
              <tr key={r.id}>
                <td><Link to={`/workflows/runs/${r.id}`} style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{r.run_reference}</Link></td>
                <td><Link to={`/applications/${r.application_id}`}>#{r.application_id}</Link></td>
                <td><Badge variant={r.mode === 'live' ? 'orange' : 'neutral'} size="sm">{r.mode}</Badge></td>
                <td style={{ fontSize: 13 }}>{r.current_step.replace(/_/g, ' ')}</td>
                <td><Badge variant={RUN_STATUS_BADGE[r.status] || 'neutral'} size="sm">{RUN_STATUS_LABEL[r.status] || r.status}</Badge></td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{new Date(r.started_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && runs.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No workflow runs yet.</div>
        )}
      </TableContainer>
    </div>
  );
}
