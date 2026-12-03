import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Clock, AlertCircle, ArrowLeft, Workflow, RotateCcw, XCircle } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { workflowService, ACTIVE_STATUSES, type WorkflowRunOut } from '../../../services/api/workflow.service';
import { useRunStream } from '../../../hooks/useRunStream';
import { Can } from '../../../components/auth/Can';
import { PERMS } from '../../../services/api/permissions';
import { RUN_STATUS_BADGE, RUN_STATUS_LABEL, errorHelp } from '../constants/errorCodes';
import { ArtifactImage } from '../components/ArtifactImage';
import { RunTimeline } from '../components/RunTimeline';

export function WorkflowRunDetails() {
  const { runId } = useParams();
  const navigate = useNavigate();
  const id = Number(runId);
  const [run, setRun] = useState<WorkflowRunOut | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!Number.isInteger(id)) return setNotFound(true);
    try {
      setRun(await workflowService.getRun(id));
    } catch (e: any) {
      if (e?.statusCode === 404) setNotFound(true);
    }
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [load]);
  useRunStream(ev => { if (ev.run_id === id) load(); });

  if (notFound) {
    return (
      <div>
        <PageHeader breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Run Details' }]} title="Workflow Run Details" />
        <EmptyState icon={<Workflow size={48} />} title="Workflow run not found" description="It does not exist or belongs to another organization."
          action={<Button variant="primary" onClick={() => navigate('/workflows')}>Back to Workflow Monitor</Button>} />
      </div>
    );
  }
  if (!run) return <div style={{ padding: 32, color: 'var(--text-muted)' }}>Loading run…</div>;

  const active = ACTIVE_STATUSES.includes(run.status);
  const help = errorHelp(run.error_details?.error_code);

  const doAction = async (fn: () => Promise<WorkflowRunOut>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setActionError(null);
    try {
      const res = await fn();
      if (res.id !== run.id) navigate(`/workflows/runs/${res.id}`);
      else setRun(res);
    } catch (e: any) {
      setActionError(e?.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Workflow Monitor', to: '/workflows' }, { label: run.run_reference }]}
        title={run.run_reference}
        subtitle={`Application #${run.application_id} · ${run.mode} mode${run.worker_id ? ` · ${run.worker_id}` : ''}`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={() => navigate(`/applications/${run.application_id}`)}>Application</Button>
            {active && (
              <Can permission={PERMS.WORKFLOWS_CANCEL}>
                <Button variant="danger" icon={<XCircle size={16} />} disabled={busy}
                  onClick={() => doAction(() => workflowService.cancelWorkflow(run.id), 'Cancel this filing run?')}>Cancel run</Button>
              </Can>
            )}
            {(run.status === 'failed' || run.status === 'cancelled') && !run.final_submit_clicked_at && (
              <Can permission={run.mode === 'live' ? [PERMS.WORKFLOWS_EXECUTE, PERMS.WORKFLOWS_EXECUTE_LIVE] : PERMS.WORKFLOWS_EXECUTE}>
                <Button variant="primary" icon={<RotateCcw size={16} />} disabled={busy}
                  onClick={() => doAction(() => workflowService.retryWorkflow(run.id),
                    'Retry starts a new browser session from Aadhaar OTP (a new OTP will be needed). Continue?')}>Retry run</Button>
              </Can>
            )}
            {run.status === 'outcome_unknown' && <Button variant="primary" onClick={() => navigate('/workflows/reconciliation')}>Reconcile</Button>}
          </div>
        }
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <Badge variant={RUN_STATUS_BADGE[run.status] || 'neutral'}>{RUN_STATUS_LABEL[run.status] || run.status}</Badge>
        {run.retry_count ? <Badge variant="neutral" size="sm">Retry #{run.retry_count}</Badge> : null}
        {run.heartbeat_at && active && <Badge variant="neutral" size="sm">Heartbeat {new Date(run.heartbeat_at).toLocaleTimeString()}</Badge>}
      </div>
      {actionError && <div style={{ marginBottom: 12, color: 'var(--error)', fontSize: 13 }}>{actionError}</div>}

      {(run.status === 'failed' || run.status === 'outcome_unknown') && (
        <Card style={{ marginBottom: 16, borderColor: 'var(--error-border)' }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{help.title}</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{run.error_details?.error}</div>
          <div style={{ fontSize: 13 }}><strong>What to do:</strong> {run.error_details?.action || help.action}</div>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: 24 }}>
        <Card pad={false}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><h3 style={{ fontSize: 15 }}>Steps</h3></div>
          {[...run.steps].sort((a, b) => a.step_order - b.step_order).map(s => {
            const shot = s.output_payload?.screenshot_artifact_id || s.output_payload?.evidence_screenshot_artifact_id;
            return (
              <div key={s.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 16 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: s.status === 'completed' ? 'var(--success)' : s.status === 'failed' ? 'var(--error)' : s.status === 'running' ? 'var(--info)' : s.status === 'waiting_human' ? 'var(--warning)' : 'var(--surface-3)', color: 'var(--white)' }}>
                  {s.status === 'completed' ? <CheckCircle2 size={14} /> : s.status === 'failed' ? <AlertCircle size={14} /> : <Clock size={14} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 13 }}>{s.step_order}. {s.step_name.replace(/_/g, ' ')}</strong>
                    <Badge size="sm" variant={s.status === 'completed' ? 'success' : s.status === 'failed' ? 'error' : s.status === 'waiting_human' ? 'warning' : 'neutral'}>{s.status.replace(/_/g, ' ')}</Badge>
                  </div>
                  {s.output_payload?.event && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.output_payload.event}</div>}
                  {s.output_payload?.certificate_number && <div style={{ fontSize: 13, fontFamily: 'var(--mono)', marginTop: 4 }}>{s.output_payload.certificate_number}</div>}
                  {s.error_details?.error && <div style={{ fontSize: 12, color: 'var(--error)', marginTop: 4 }}>{s.error_details.error}</div>}
                  {s.error_details?.portal_message && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Portal: {s.error_details.portal_message}</div>}
                  {shot && <details style={{ marginTop: 6 }}><summary style={{ fontSize: 12, cursor: 'pointer' }}>Screenshot</summary><ArtifactImage artifactId={shot} alt={`Step ${s.step_order} screenshot`} /></details>}
                </div>
              </div>
            );
          })}
        </Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {run.checkpoints.some(c => c.status === 'waiting') && (
            <Card>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Waiting for operator</div>
              <Link to="/workflows/checkpoints">Open the checkpoint inbox →</Link>
            </Card>
          )}
          <RunTimeline runId={run.id} />
        </div>
      </div>
    </div>
  );
}
