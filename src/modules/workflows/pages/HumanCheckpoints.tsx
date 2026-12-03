import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, ArrowRight, Clock } from 'lucide-react';
import { PageHeader, Badge, Button, Card } from '../../../components/ui';
import {
  workflowService,
  validateCheckpointInput,
  type HumanCheckpointOut,
  type ResolveCheckpointPayload,
} from '../../../services/api/workflow.service';
import { getTokenClaims } from '../../../services/api/interceptors';
import { useRunStream } from '../../../hooks/useRunStream';
import { Can } from '../../../components/auth/Can';
import { PERMS } from '../../../services/api/permissions';
import { ArtifactImage } from '../components/ArtifactImage';

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function Countdown({ cp }: { cp: HumanCheckpointOut }) {
  const now = useNow();
  const deadline = cp.expires_at ? new Date(cp.expires_at).getTime() : new Date(cp.created_at).getTime() + (cp.sla_seconds ?? 600) * 1000;
  const left = Math.max(0, Math.floor((deadline - now) / 1000));
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const variant = left < 60 ? 'error' : left < 180 ? 'warning' : 'info';
  return <Badge variant={variant} size="sm"><Clock size={12} style={{ display: 'inline', marginRight: 4 }} />{left ? `${mm}:${ss}` : 'expired'}</Badge>;
}

function ResolveForm({ cp, onDone }: { cp: HumanCheckpointOut; onDone: () => void }) {
  const [form, setForm] = useState<ResolveCheckpointPayload>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isPan = cp.checkpoint_type === 'pan_review';

  const submit = async (override?: ResolveCheckpointPayload) => {
    const payload = { ...form, ...override };
    const invalid = validateCheckpointInput(cp.checkpoint_type, payload);
    if (invalid) {
      setError(invalid);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await workflowService.resolveCheckpoint(cp.id, payload);
      onDone();
    } catch (e: any) {
      setError(e?.message || 'Could not resolve checkpoint');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {cp.completion_evidence?.captcha_image_artifact_id && (
        <ArtifactImage artifactId={cp.completion_evidence.captcha_image_artifact_id} alt="Portal captcha" style={{ maxHeight: 70, background: '#fff', padding: 4 }} />
      )}
      {isPan && cp.completion_evidence?.issues?.length ? (
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: 'var(--text-secondary)' }}>
          {cp.completion_evidence.issues.map((i, idx) => <li key={idx}>{i.message}</li>)}
        </ul>
      ) : null}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(cp.checkpoint_type === 'otp' || cp.checkpoint_type === 'captcha_and_otp') && (
          <input className="input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6-digit OTP"
            style={{ width: 140 }} value={form.otp ?? ''} onChange={e => setForm(f => ({ ...f, otp: e.target.value.replace(/\D/g, '') }))} />
        )}
        {(cp.checkpoint_type === 'captcha_and_otp' || cp.checkpoint_type === 'verify_captcha') && (
          <input className="input" maxLength={8} placeholder="Captcha" style={{ width: 140 }}
            value={form.captcha ?? ''} onChange={e => setForm(f => ({ ...f, captcha: e.target.value.trim() }))} />
        )}
        {isPan ? (
          <>
            <Button variant="primary" size="sm" disabled={busy} onClick={() => submit({ action: 'confirm' })}>Confirm & submit as-is</Button>
            <Button variant="danger" size="sm" disabled={busy} onClick={() => submit({ action: 'cancel' })}>Cancel filing</Button>
          </>
        ) : (
          <Button variant="primary" size="sm" disabled={busy} onClick={() => submit()}>{busy ? 'Submitting…' : 'Submit'}</Button>
        )}
      </div>
      {error && <div style={{ fontSize: 12, color: 'var(--error)' }}>{error}</div>}
    </div>
  );
}

export function HumanCheckpoints() {
  const navigate = useNavigate();
  const [checkpoints, setCheckpoints] = useState<HumanCheckpointOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [mineOnly, setMineOnly] = useState(false);
  const myId = Number(getTokenClaims().sub);

  const fetchCheckpoints = useCallback(async () => {
    try {
      setCheckpoints(await workflowService.getPendingCheckpoints());
    } catch (err) {
      console.error('Failed to load pending checkpoints:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCheckpoints();
    const interval = setInterval(fetchCheckpoints, 15000); // fallback; SSE drives real-time updates
    return () => clearInterval(interval);
  }, [fetchCheckpoints]);

  useRunStream(ev => {
    if (ev.type.startsWith('CHECKPOINT_') || ev.type.startsWith('RUN_')) {
      fetchCheckpoints();
      if (ev.type === 'CHECKPOINT_OPENED' && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('TAXLA: operator action needed', { body: `Run #${ev.run_id}: ${ev.payload?.type ?? 'checkpoint'}` });
      }
    }
  });

  useEffect(() => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission();
  }, []);

  const shown = mineOnly ? checkpoints.filter(c => c.assigned_to_user_id === myId) : checkpoints;

  return (
    <div>
      <PageHeader
        title="Checkpoint Inbox"
        subtitle="Statutory gates waiting for an authorised operator (Aadhaar OTP, PAN review, final OTP + captcha)."
        breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Checkpoints' }]}
        actions={
          <label style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={mineOnly} onChange={e => setMineOnly(e.target.checked)} /> Assigned to me
          </label>
        }
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {shown.map(c => (
          <Card key={c.id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 260 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                  <ShieldAlert size={16} style={{ color: 'var(--warning)' }} />
                  <strong style={{ fontSize: 14 }}>{c.required_action.replace(/_/g, ' ')}</strong>
                  <Badge variant="warning" size="sm">{c.checkpoint_type.toUpperCase()}</Badge>
                  <Countdown cp={c} />
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>{c.instructions}</div>
                <Can permission={PERMS.CHECKPOINTS_RESOLVE} fallback={<div style={{ fontSize: 12, color: 'var(--text-muted)' }}>You cannot resolve checkpoints.</div>}>
                  <ResolveForm cp={c} onDone={fetchCheckpoints} />
                </Can>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>Run #{c.workflow_run_id}</span>
                <Button variant="secondary" size="sm" icon={<ArrowRight size={14} />} onClick={() => navigate(`/workflows/runs/${c.workflow_run_id}`)}>
                  Open run
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {!loading && shown.length === 0 && (
        <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
          <ShieldCheck size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>No checkpoints waiting for action</div>
          <p style={{ fontSize: 13 }}>New OTP / captcha requests appear here instantly.</p>
        </div>
      )}
    </div>
  );
}
