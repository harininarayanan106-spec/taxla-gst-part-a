import { useCallback, useEffect, useState } from 'react';
import { Award, Copy, Download } from 'lucide-react';
import { Card, Badge, Button } from '@/components';
import { certificateService, type CertificateOut } from '@/services/api/ops.service';
import { ENDPOINTS } from '@/services/api/endpoints';
import { downloadAuthed } from '@/hooks/useAuthedObjectUrl';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'error' | 'info'> = {
  captured: 'info', portal_verified: 'success', manual_verified: 'success', mismatch: 'error',
};

/** Udyam outcome: URN, verification status and the stored certificate file. */
export function CertificateCard({ applicationId, refreshKey }: { applicationId: number; refreshKey?: unknown }) {
  const [certs, setCerts] = useState<CertificateOut[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(() => certificateService.list(applicationId).then(setCerts).catch(() => setCerts([])), [applicationId]);
  useEffect(() => { load(); }, [load, refreshKey]);

  if (!certs.length) return null;
  const c = certs[0];

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h3 style={{ fontSize: 15, display: 'flex', gap: 8, alignItems: 'center' }}><Award size={16} style={{ color: 'var(--success)' }} /> Udyam registration</h3>
        <Badge variant={STATUS_VARIANT[c.verification_status] || 'info'} size="sm">{c.verification_status.replace(/_/g, ' ')}</Badge>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 600 }}>{c.registration_number}</span>
        <Button size="sm" variant="ghost" icon={<Copy size={12} />} onClick={() => navigator.clipboard?.writeText(c.registration_number).then(() => setMsg('Copied'))}>Copy</Button>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10 }}>
        {c.classification ? `Classification: ${c.classification} · ` : ''}Captured {new Date(c.created_at).toLocaleString()}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Can permission={PERMS.CERTIFICATES_DOWNLOAD}>
          {c.artifact_id ? (
            <Button variant="primary" size="sm" icon={<Download size={14} />}
              onClick={() => downloadAuthed(ENDPOINTS.CERTIFICATES.DOWNLOAD(c.id), `${c.registration_number}.pdf`).catch(e => setMsg(e.message))}>
              Download certificate
            </Button>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--warning)' }}>Certificate file not captured — download it from the portal.</span>
          )}
        </Can>
        {c.verification_status === 'captured' && (
          <Can permission={PERMS.APPLICATIONS_APPROVE}>
            <Button variant="secondary" size="sm" onClick={() => certificateService.verify(c.id, 'manual_verified').then(load)}>Mark verified on portal</Button>
          </Can>
        )}
      </div>
      {msg && <div style={{ fontSize: 12, marginTop: 6, color: 'var(--text-muted)' }}>{msg}</div>}
    </Card>
  );
}
