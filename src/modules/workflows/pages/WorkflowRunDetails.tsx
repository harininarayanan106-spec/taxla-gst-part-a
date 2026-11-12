import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Clock, AlertCircle, ArrowLeft, ShieldAlert, Workflow } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { getWorkflowRun, getApplication, getCustomer } from '../../../data/mockData';

export function WorkflowRunDetails() {
  const { runId } = useParams();
  const navigate = useNavigate();
  const numericRunId = runId ? Number(runId) : NaN;
  const run = Number.isInteger(numericRunId)
    ? getWorkflowRun(numericRunId)
    : undefined;

  if (!run) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Workflow Monitor', to: '/workflows' }, { label: 'Run Details' }]}
          title="Workflow Run Details"
        />
        <EmptyState
          icon={<Workflow size={48} />}
          title="Workflow Run Not Found"
          description="The requested workflow run execution does not exist."
          action={<Button variant="primary" onClick={() => navigate('/workflows')}>Back to Workflow Monitor</Button>}
        />
      </div>
    );
  }

  const app = getApplication(run.appId);
  const cust = getCustomer(app?.customerId);

  const steps = [
    { name: 'Readiness check', status: 'completed', time: '08:20:00' },
    { name: 'Load approved snapshot v3', status: 'completed', time: '08:21:00' },
    { name: 'Open Udyam portal', status: 'completed', time: '08:25:00' },
    { name: run.step, status: run.status === 'running' ? 'running' : run.status === 'failed' ? 'failed' : 'completed', time: '08:35:00' },
  ];

  return (
    <div>
      <PageHeader breadcrumbs={[{ label: 'Automation', to: '/automation' }, { label: 'Workflow Monitor', to: '/automation' }, { label: run.ref }]} title={run.ref} subtitle={`${app?.ref || 'Application'} · ${cust.name}`} actions={<Button variant="secondary" icon={<ArrowLeft size={16} />}>Back to Monitor</Button>} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <Badge variant={run.status === 'completed' ? 'success' : run.status === 'failed' ? 'error' : run.status === 'running' ? 'info' : 'warning'}>{run.status.replace(/_/g, ' ')}</Badge>
        <Badge variant="neutral" size="sm">v{run.version}</Badge>
        {run.checkpoint && <Badge variant="error" size="sm">Checkpoint: {run.checkpoint}</Badge>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        <Card pad={false}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><h3 style={{ fontSize: 15 }}>Execution Timeline</h3></div>
          {steps.map((s, i) => (
            <div key={i} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 16 }}>
              <div style={{ position: 'relative' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.status === 'completed' ? 'var(--success)' : s.status === 'running' ? 'var(--info)' : s.status === 'failed' ? 'var(--error)' : 'var(--surface-3)', color: 'var(--white)' }}>
                  {s.status === 'completed' ? <CheckCircle2 size={16} /> : s.status === 'running' ? <Clock size={16} /> : s.status === 'failed' ? <AlertCircle size={16} /> : <Clock size={16} />}
                </div>
                {i < steps.length - 1 && <div style={{ width: 2, height: 24, background: 'var(--border)', position: 'absolute', left: 15, top: 32 }} />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.time}</div>
                {s.status === 'running' && <div style={{ fontSize: 12, color: 'var(--info)', marginTop: 4 }}>In progress…</div>}
              </div>
            </div>
          ))}
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 13, marginBottom: 12 }}>Run Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Snapshot</span><span style={{ fontFamily: 'var(--mono)' }}>v3</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Service</span><span>{run.service}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Retries</span><span>{run.retryCount}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Step</span><span>{run.step}</span></div>
            </div>
          </Card>

          {run.checkpoint && (
            <Card style={{ border: '1px solid var(--warning-border)', background: 'var(--warning-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <ShieldAlert size={18} style={{ color: 'var(--warning)' }} />
                <h3 style={{ fontSize: 13, color: 'var(--warning)' }}>Human Checkpoint</h3>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>{run.checkpoint} — an authorised employee must complete this action through the permitted process.</p>
              <Button variant="primary" block>Open Checkpoint</Button>
            </Card>
          )}

          {run.status === 'outcome_unknown' && (
            <Card style={{ border: '1px solid var(--error-border)', background: 'var(--error-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <AlertCircle size={18} style={{ color: 'var(--error)' }} />
                <h3 style={{ fontSize: 13, color: 'var(--error)' }}>Outcome Uncertain</h3>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>Portal acknowledged submission but verification is pending. Do not retry without reconciliation.</p>
              <Button variant="secondary" block>Verify Outcome</Button>
            </Card>
          )}

          {run.status === 'completed' && (
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
                <h3 style={{ fontSize: 13 }}>Run Completed</h3>
              </div>
              <Link to={app ? `/applications/${app.id}` : '/applications'}><Button variant="primary" block>View Application</Button></Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
