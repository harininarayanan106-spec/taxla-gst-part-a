import { useCallback, useEffect, useState } from 'react';
import { Copy, Link2, RefreshCw, XCircle } from 'lucide-react';
import { Badge, Button, Card } from '../../../components/ui';
import { hasPermission, PERMS } from '../../../services/api/permissions';
import {
  clientLinkApi,
  clientLinkUrl,
  type ClientLinkStatus,
} from '../../../services/api/public-requirements.service';

function fmt(d: string | null | undefined): string {
  return d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';
}

function statusOf(l: ClientLinkStatus): { label: string; tone: 'success' | 'warning' | 'neutral' | 'error' } {
  if (!l.exists) return { label: 'No link yet', tone: 'neutral' };
  if (l.is_expired) return { label: 'Expired', tone: 'error' };
  if (l.submitted_at) return { label: l.submit_count > 1 ? `Submitted ×${l.submit_count}` : 'Submitted', tone: 'success' };
  if (l.last_saved_at) return { label: 'Client filling', tone: 'warning' };
  if (l.first_opened_at) return { label: 'Opened', tone: 'warning' };
  return { label: 'Not opened', tone: 'neutral' };
}

/** Staff panel: create / copy / revoke the client's requirement-form link. */
export function ClientLinkPanel({ applicationId, onClientDataChanged }: { applicationId: number; onClientDataChanged?: () => void }) {
  const canEdit = hasPermission(PERMS.REQUIREMENTS_EDIT);
  const [link, setLink] = useState<ClientLinkStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLink(await clientLinkApi.get(applicationId));
    } catch {
      setLink(null);
    }
  }, [applicationId]);

  useEffect(() => { load(); }, [load]);

  const copy = async (l: ClientLinkStatus) => {
    const url = clientLinkUrl(l);
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setMsg('Link copied. Paste it into WhatsApp / email for the client.');
    } catch {
      window.prompt('Copy this link for the client:', url);
    }
    setTimeout(() => setMsg(null), 4000);
  };

  const create = async () => {
    if (link?.exists && !link.is_expired &&
        !window.confirm('Create a new link? The old link will stop working.')) return;
    setBusy(true);
    try {
      const l = await clientLinkApi.create(applicationId);
      setLink(l);
      await copy(l);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not create link.');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async () => {
    if (!window.confirm('Stop this link? The client will no longer be able to open the form.')) return;
    setBusy(true);
    try {
      await clientLinkApi.revoke(applicationId);
      await load();
    } finally {
      setBusy(false);
    }
  };

  if (!link) return null;
  const st = statusOf(link);
  const active = link.exists && !link.is_expired;
  const url = clientLinkUrl(link);

  return (
    <Card>
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Link2 size={16} />
            <strong style={{ fontSize: 14 }}>Client form link</strong>
            <Badge variant={st.tone}>{st.label}</Badge>
          </div>
          {canEdit && (
            <div style={{ display: 'flex', gap: 8 }}>
              {active && url && (
                <Button size="sm" variant="secondary" onClick={() => copy(link)} disabled={busy}>
                  <Copy size={14} /> Copy link
                </Button>
              )}
              <Button size="sm" onClick={create} disabled={busy}>
                <RefreshCw size={14} /> {active ? 'New link' : 'Create & copy link'}
              </Button>
              {active && (
                <Button size="sm" variant="secondary" onClick={revoke} disabled={busy}>
                  <XCircle size={14} /> Stop
                </Button>
              )}
            </div>
          )}
        </div>
        {link.exists && (
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <span>Expires: {fmt(link.expires_at)}</span>
            <span>Opened: {fmt(link.first_opened_at)}</span>
            <span>Last client save: {fmt(link.last_saved_at)}</span>
            <span>Submitted: {fmt(link.submitted_at)}</span>
            {link.last_saved_at && onClientDataChanged && (
              <button type="button" onClick={() => { load(); onClientDataChanged(); }}
                style={{ background: 'none', border: 'none', color: 'var(--orange-deep)', cursor: 'pointer', fontSize: 12, padding: 0 }}>
                Reload client data
              </button>
            )}
          </div>
        )}
        {msg && <div style={{ fontSize: 12, color: 'var(--success)' }}>{msg}</div>}
        {active && url && /\/\/(localhost|127\.0\.0\.1)[:/]/.test(url) && (
          <div style={{ fontSize: 12, color: 'var(--error)' }}>
            This link points to your own computer, so the client cannot open it. Set PUBLIC_FORM_BASE_URL in
            taxla-backend/.env to your forwarded-port URL and restart the backend.
          </div>
        )}
      </div>
    </Card>
  );
}
