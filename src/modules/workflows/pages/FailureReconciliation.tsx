import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { PageHeader, Badge, Button, Card } from '../../../components/ui';
import { workflowService, type WorkflowRunOut } from '../../../services/api/workflow.service';
import { Can } from '../../../components/auth/Can';
import { PERMS } from '../../../services/api/permissions';
import { errorHelp } from '../constants/errorCodes';

const URN_RX = /^UDYAM-[A-Z]{2}-\d{2}-\d{7}$/;

function ReconcileRow({ run, onDone }: { run: WorkflowRunOut; onDone: () => void }) {
  const [urn, setUrn] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitted = Boolean(run.final_submit_clicked_at);

  const act = async (resolution: 'registered' | 'not_registered') => {
    if (resolution === 'registered' && !URN_RX.test(urn.trim().toUpperCase())) {
      setError('Enter the URN exactly as shown on the portal, e.g. UDYAM-TN-02-0123456');
      return;
    }
    if (resolution === 'not_registered' && !window.confirm('Confirm you checked the Udyam portal and NO registration exists for this enterprise?')) return;
    setBusy(true);
    setError(null);
    try {
      await workflowService.reconcileRun(run.id, resolution, resolution === 'registered' ? urn.trim().toUpperCase() : undefined);
      onDone();
    } catch (e: any) {
      setError(e?.message || 'Reconciliation failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
            <Link to={`/workflows/runs/${run.id}`} style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>{run.run_reference}</Link>
            <Badge variant={run.status === 'outcome_unknown' ? 'warning' : 'error'} size="sm">
              {run.status === 'outcome_unknown' ? 'Outcome uncertain' : 'Failed'}
            </Badge>
            <Link to={`/applications/${run.application_id}`} style={{ fontSize: 12 }}>Application #{run.application_id}</Link>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{run.error_details?.error || errorHelp(run.error_details?.error_code).title}</div>
          {submitted && (
            <div style={{ fontSize: 12, marginTop: 4, color: 'var(--warning)' }}>
              Final Submit was clicked at {new Date(run.final_submit_clicked_at!).toLocaleString()} — the filing may already be registered.
            </div>
          )}
        </div>
        <Can permission={PERMS.WORKFLOWS_EXECUTE_LIVE} fallback={<span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Requires live-filing permission</span>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 300 }}>
            <input className="input" placeholder="UDYAM-XX-00-0000000 (if registered)" value={urn} onChange={e => setUrn(e.target.value)} />
            <div style={{ display: 'flex', gap: 8 }}>
              <Button variant="primary" size="sm" disabled={busy} onClick={() => act('registered')}>Mark registered</Button>
              <Button variant="secondary" size="sm" disabled={busy} onClick={() => act('not_registered')}>Not registered</Button>
            </div>
            {error && <div style={{ fontSize: 12, color: 'var(--error)' }}>{error}</div>}
          </div>
        </Can>
      </div>
    </Card>
  );
}

export function FailureReconciliation() {
  const [runs, setRuns] = useState<WorkflowRunOut[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await workflowService.listRuns(['outcome_unknown'], 200);
      setRuns(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div>
      <PageHeader title="Outcome Reconciliation" subtitle="Filings whose result could not be confirmed automatically." breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Reconciliation' }]} />

      <div style={{ padding: 16, background: 'var(--error-bg)', border: '1px solid var(--error-border)', borderRadius: 'var(--radius-lg)', marginBottom: 20, display: 'flex', gap: 12 }}>
        <AlertCircle size={20} style={{ color: 'var(--error)' }} />
        <div>
          <div style={{ fontWeight: 500, fontSize: 14, color: 'var(--error)' }}>Check the Udyam portal before deciding. Do not resubmit.</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            A second submission for the same Aadhaar / PAN creates a duplicate registration. Look the enterprise up on the portal, then record the result here.
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {runs.map(r => <ReconcileRow key={r.id} run={r} onDone={load} />)}
      </div>

      {!loading && runs.length === 0 && (
        <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
          <CheckCircle2 size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>Nothing to reconcile</div>
          <p style={{ fontSize: 13 }}>Every submitted filing has a confirmed outcome.</p>
        </div>
      )}
    </div>
  );
}
