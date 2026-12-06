import { useEffect, useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { Modal } from '@/components/feedback/Modal';
import { toast } from '@/components/feedback/Toast';
import { Button } from '@/components';
import { applicationsApi } from '@/services/api/applications.service';

export interface DeletableApplication {
  id: number;
  application_number: string;
  /** Customer (or business) name shown in the dialog. */
  name: string;
}

/**
 * "Delete Application?" pop-up (server: DELETE /applications/{id}, needs applications.cancel). The caller decides
 * who sees the trigger button (wrap it in <Can>). On open it asks the server whether deletion is allowed
 * (filing submitted, payment received, certificate issued, filing running) and shows the reasons instead of a
 * delete button when it is not. The UI only changes after the server confirms the delete.
 */
export function DeleteApplicationModal({ app, onClose, onDeleted }: {
  app: DeletableApplication | null;
  onClose: () => void;
  onDeleted: (id: number) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [check, setCheck] = useState<{ id: number; reasons: string[]; paymentStatus?: string; retained?: boolean } | null>(null);

  useEffect(() => {
    if (!app) return;
    let live = true;
    setErr(null);
    setCheck(null);
    applicationsApi.deletionCheck(app.id)
      .then(r => { if (live) setCheck({ id: app.id, reasons: r.reasons ?? [], paymentStatus: r.payment_status, retained: !!r.payments_retained }); })
      .catch(() => { if (live) setCheck({ id: app.id, reasons: [] }); }); // the server re-checks on delete anyway
    return () => { live = false; };
  }, [app?.id]);

  if (!app) return null;

  const checking = !check || check.id !== app.id;
  const blocked = !checking && check!.reasons.length > 0;
  const close = () => { if (busy) return; setErr(null); onClose(); };

  const confirm = async () => {
    if (busy) return;                                   // no duplicate requests
    setBusy(true);
    setErr(null);
    try {
      await applicationsApi.deleteApplication(app.id);
      toast('Application deleted successfully.');
      onDeleted(app.id);
    } catch (e: any) {
      const reasons: string[] | undefined = e?.details?.reasons;
      if (reasons?.length) setCheck({ id: app.id, reasons });
      setErr(reasons?.length ? null : (e?.message || 'Could not delete. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={close}
      title="Delete Application?"
      width={480}
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>Cancel</Button>
          {!blocked && (
            <Button variant="danger" icon={<Trash2 size={14} />} disabled={busy || checking} onClick={confirm}>
              {busy ? 'Deleting…' : 'Delete Application'}
            </Button>
          )}
        </>
      }
    >
      <div className="udy-del">
        <div className="udy-del-app">
          <strong>{app.name}</strong>
          <span>{app.application_number}</span>
          {check?.paymentStatus && <span>Payment: {check.paymentStatus}</span>}
        </div>
        {blocked ? (
          <div className="udy-del-warn" role="alert">
            <AlertTriangle size={16} />
            <div>
              <strong>This application cannot be deleted.</strong>
              <ul className="udy-del-reasons">{check!.reasons.map(r => <li key={r}>{r}</li>)}</ul>
            </div>
          </div>
        ) : (
          <div className="udy-del-warn">
            <AlertTriangle size={16} />
            <span>
              {check?.retained ? (
                <>
                  Are you sure you want to delete this application? Its payment and financial records will be
                  retained for audit purposes. <strong>This action cannot be undone.</strong>
                </>
              ) : (
                <>
                  Are you sure you want to delete application <strong>{app.application_number}</strong> for{' '}
                  <strong>{app.name}</strong>? This action cannot be undone.
                </>
              )}
            </span>
          </div>
        )}
        {checking && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Checking whether it can be deleted…</div>}
        {err && <div className="udy-del-err" role="alert">{err}</div>}
      </div>
    </Modal>
  );
}
