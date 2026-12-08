import { useState } from 'react';
import { CheckCircle2, MonitorX, MousePointerClick } from 'lucide-react';
import { Button, Modal } from '../../../components/ui';
import { PERMS, hasAll } from '../../../services/api/permissions';
import { workflowService, type BrowserSessionOut, type WorkflowRunOut } from '../../../services/api/workflow.service';

interface ManualControlBarProps {
  session: BrowserSessionOut;
  /** The run being taken over. Without a run (portal opened manually) only Close Browser is offered. */
  run?: WorkflowRunOut | null;
  onChanged: (run?: WorkflowRunOut) => void;
}

/** Banner + actions shown while the operator has manual control of the portal browser. */
export function ManualControlBar({ session, run, onChanged }: ManualControlBarProps) {
  const [completeOpen, setCompleteOpen] = useState(false);
  const [urn, setUrn] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canComplete = !!run && ['failed', 'cancelled', 'outcome_unknown'].includes(run.status) && hasAll([PERMS.WORKFLOWS_EXECUTE_LIVE]);
  const canClose = hasAll([PERMS.WORKFLOWS_CANCEL]);

  const closeBrowser = async () => {
    if (!window.confirm('Close the portal browser? Anything not yet submitted on the portal will be lost.')) return;
    setBusy(true);
    setError(null);
    try {
      await workflowService.closeBrowserSession(session.session_id);
      onChanged();
    } catch (e: any) {
      setError(e?.message || 'Could not close the browser');
    } finally {
      setBusy(false);
    }
  };

  const complete = async () => {
    if (!run) return;
    const value = urn.trim().toUpperCase();
    if (value && !/^UDYAM-[A-Z]{2}-\d{2}-\d{7}$/.test(value)) {
      setError('Udyam number must look like UDYAM-XX-00-0000000.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await workflowService.completeRunManually(run.id, { udyam_number: value || undefined, notes: notes.trim() || undefined });
      setCompleteOpen(false);
      onChanged(res);
    } catch (e: any) {
      setError(e?.message || 'Could not mark the run completed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pf-alert" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap',
      background: 'var(--warning-bg, #fff7ed)', color: 'inherit', borderColor: 'var(--warning, #f59e0b)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <MousePointerClick size={16} />
        <span><strong>Manual Control Active</strong> — You can interact directly with the portal.</span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {canComplete && (
          <Button variant="primary" size="sm" icon={<CheckCircle2 size={14} />} disabled={busy} onClick={() => { setError(null); setCompleteOpen(true); }}>
            Mark Completed Manually
          </Button>
        )}
        {canClose && (
          <Button variant="secondary" size="sm" icon={<MonitorX size={14} />} disabled={busy} onClick={closeBrowser}>
            Close Browser
          </Button>
        )}
      </div>
      {error && !completeOpen && <div style={{ width: '100%', color: 'var(--error)', fontSize: 13 }}>{error}</div>}

      <Modal open={completeOpen} onClose={() => setCompleteOpen(false)} title="Mark filing completed manually"
        footer={(
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setCompleteOpen(false)} disabled={busy}>Cancel</Button>
            <Button variant="primary" onClick={complete} disabled={busy}>{busy ? 'Saving…' : 'Mark completed'}</Button>
          </div>
        )}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Use this after you finished the registration yourself on the portal. Enter the Udyam number shown by the portal, if any.
          </p>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
            Udyam Registration Number (optional)
            <input className="input" value={urn} placeholder="UDYAM-XX-00-0000000" onChange={e => setUrn(e.target.value)} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
            Notes (optional)
            <textarea className="input" rows={3} maxLength={2000} value={notes} onChange={e => setNotes(e.target.value)} />
          </label>
          {error && <div style={{ color: 'var(--error)', fontSize: 13 }}>{error}</div>}
        </div>
      </Modal>
    </div>
  );
}
