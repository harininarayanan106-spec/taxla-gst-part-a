import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, AlertCircle, Settings, PauseCircle } from 'lucide-react';
import { Card, PageHeader, Badge, Button } from '@/components';
import { useMsmeReadiness, useMsmeSummary } from '../services/msme.service';
import { ClassificationCalculator } from '../components/ClassificationCalculator';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';

const STATUS_VARIANT = { verified: 'success', needs_review: 'warning', missing: 'error' } as const;

export function ServiceUdyam() {
  const navigate = useNavigate();
  const readiness = useMsmeReadiness();
  const summary = useMsmeSummary();
  const s = summary.data;

  return (
    <div>
      <PageHeader
        title="MSME / Udyam Registration"
        subtitle="Live service readiness, filing activity and the classification tool."
        breadcrumbs={[{ label: 'Services' }, { label: 'MSME / Udyam' }]}
        actions={
          <>
            <Can permission={PERMS.USERS_MANAGE}>
              <Button variant="secondary" icon={<Settings size={16} />} onClick={() => navigate('/services/field-mapping')}>Configure</Button>
            </Can>
            <Button variant="primary" onClick={() => navigate('/applications?service=udyam')}>Open Applications</Button>
          </>
        }
      />

      {s?.portal_paused && (
        <div style={{ padding: 12, marginBottom: 16, borderRadius: 'var(--radius-lg)', background: 'var(--error-bg)', border: '1px solid var(--error-border)', display: 'flex', gap: 8, alignItems: 'center' }}>
          <PauseCircle size={18} style={{ color: 'var(--error)' }} />
          <span style={{ fontSize: 13 }}><strong>Live Udyam filing is paused.</strong> {s.portal_paused_reason}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Runs today', value: s?.runs_today },
          { label: 'Waiting for operator', value: s?.runs_waiting_checkpoint },
          { label: 'Needs reconciliation', value: s?.runs_outcome_unknown },
          { label: 'Certificates (30 days)', value: s?.certificates_issued_30d },
          { label: 'Live success rate (30 days)', value: s?.success_rate_30d != null ? `${s.success_rate_30d}%` : '—' },
        ].map(t => (
          <Card key={t.label}>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600 }}>{summary.isLoading ? '…' : t.value ?? 0}</div>
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 20 }}>
        <Card pad={false}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><h3 style={{ fontSize: 15 }}>Readiness checklist</h3></div>
          {readiness.isError && (
            <div style={{ padding: 20, color: 'var(--error)', fontSize: 13, display: 'flex', gap: 8 }}>
              <AlertCircle size={16} /> Could not load readiness: {(readiness.error as Error)?.message}
            </div>
          )}
          {readiness.isLoading && <div style={{ padding: 20, fontSize: 13, color: 'var(--text-muted)' }}>Checking configuration…</div>}
          {readiness.data?.map(r => (
            <div key={r.key} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
              {r.status === 'verified' ? <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
                : r.status === 'missing' ? <AlertCircle size={18} style={{ color: 'var(--error)' }} />
                : <Clock size={18} style={{ color: 'var(--warning)' }} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13 }}>{r.label}</div>
                {r.detail && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.detail}</div>}
              </div>
              <Badge variant={STATUS_VARIANT[r.status]} size="sm">{r.status.replace(/_/g, ' ')}</Badge>
            </div>
          ))}
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <ClassificationCalculator />
          {s && (
            <Card>
              <h3 style={{ fontSize: 15, marginBottom: 8 }}>Applications by stage</h3>
              {Object.entries(s.applications_by_stage).map(([stage, n]) => (
                <div key={stage} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0' }}>
                  <span>{stage.replace(/_/g, ' ')}</span><strong>{n}</strong>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
