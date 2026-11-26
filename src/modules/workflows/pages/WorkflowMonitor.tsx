import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, PageHeader, Badge, TableContainer } from '../../../components/ui';
import { workflowService, type WorkflowRunOut } from '../../../services/api/workflow.service';

const statusMap: Record<string, 'info' | 'warning' | 'error' | 'success'> = {
  running: 'info',
  waiting_human: 'warning',
  failed: 'error',
  outcome_unknown: 'error',
  completed: 'success',
};

export function WorkflowMonitor() {
  const [runs, setRuns] = useState<WorkflowRunOut[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRuns = async () => {
    try {
      const data = await workflowService.getWorkflowsByApplication(3);
      setRuns(data);
    } catch (err) {
      console.error('Failed to load workflow runs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRuns();
    const interval = setInterval(fetchRuns, 3000);
    return () => clearInterval(interval);
  }, []);

  const summary = {
    running: runs.filter(w => w.status === 'running').length,
    waiting: runs.filter(w => w.status === 'waiting_human').length,
    failed: runs.filter(w => w.status === 'failed').length,
    unknown: 0,
    completed: runs.filter(w => w.status === 'completed').length,
  };

  return (
    <div>
      <PageHeader
        title="Workflow Monitor"
        subtitle="Real-time view of automation runs and background workflows."
        breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Workflow Monitor' }]}
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--info)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Running</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--info)' }}>{summary.running}</div>
        </Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--warning)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Waiting Human</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--warning)' }}>{summary.waiting}</div>
        </Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--error)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Failed</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--error)' }}>{summary.failed}</div>
        </Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--success)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Completed</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--success)' }}>{summary.completed}</div>
        </Card>
      </div>

      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Run Ref</th>
              <th>Application</th>
              <th>Service</th>
              <th>Current Step</th>
              <th>Status</th>
              <th>Started</th>
              <th>Completed</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {runs.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    {loading ? 'Loading automation runs...' : 'No workflow runs active'}
                  </div>
                  <div style={{ fontSize: 13 }}>
                    Background automation runs and submission tasks will appear here in real time.
                  </div>
                </td>
              </tr>
            ) : (
              runs.map(r => (
                <tr key={r.id}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 }}>{r.run_reference}</td>
                  <td>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>TX-2026-0003</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Vasantharaj</div>
                  </td>
                  <td>MSME / Udyam Assistance</td>
                  <td>{r.current_step}</td>
                  <td>
                    <Badge variant={statusMap[r.status] || 'neutral'} size="sm">
                      {r.status.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {new Date(r.started_at).toLocaleTimeString()}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {r.completed_at ? new Date(r.completed_at).toLocaleTimeString() : '—'}
                  </td>
                  <td>
                    <Link to={`/applications/3`} style={{ fontSize: 12, color: 'var(--orange-deep)', fontWeight: 600 }}>
                      Open Workspace →
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
