import { useCallback, useEffect, useRef, useState } from 'react';
import { UploadCloud, FileText, Check, X } from 'lucide-react';
import { Card, Badge, Button } from '@/components';
import { apiClient } from '@/services/api/api-client';
import { ENDPOINTS } from '@/services/api/endpoints';
import { documentIntelService, type ExtractionCandidate } from '@/services/api/ops.service';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';

interface DocRow { id: number; original_filename: string; status: string; classification?: string | null; mime_type: string }

const BAND: Record<string, 'success' | 'warning' | 'error'> = { high: 'success', medium: 'warning', low: 'error' };

/** Upload KYC/business documents; AI extraction candidates are reviewed and accepted into the requirements. */
export function DocumentUploadPanel({ applicationId, onAccepted }: { applicationId: number; onAccepted?: () => void }) {
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [cands, setCands] = useState<ExtractionCandidate[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      setDocs(await apiClient<DocRow[]>(ENDPOINTS.DOCUMENTS.BASE, { params: { application_id: applicationId } }));
    } catch {
      setDocs([]);
    }
  }, [applicationId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000); // extraction status updates
    return () => clearInterval(t);
  }, [load]);

  const openDoc = async (id: number) => {
    setOpen(id);
    setCands(await documentIntelService.candidates(id).catch(() => []));
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setMsg(null);
    try {
      for (const f of Array.from(files)) {
        if (f.size > 10 * 1024 * 1024) throw new Error(`${f.name} is larger than 10 MB`);
        await documentIntelService.upload(applicationId, f);
      }
      setMsg('Uploaded. Extraction runs in the background.');
      load();
    } catch (e: any) {
      setMsg(e?.message || 'Upload failed');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const decide = async (c: ExtractionCandidate, d: 'accept' | 'reject') => {
    await documentIntelService.decide(c.id, d);
    if (open) setCands(await documentIntelService.candidates(open));
    if (d === 'accept') onAccepted?.();
  };

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h3 style={{ fontSize: 15 }}>Documents</h3>
        <Can permission={PERMS.DOCUMENTS_UPLOAD}>
          <input ref={input} type="file" accept="application/pdf,image/jpeg,image/png" multiple hidden onChange={e => upload(e.target.files)} />
          <Button size="sm" variant="primary" icon={<UploadCloud size={14} />} disabled={busy} onClick={() => input.current?.click()}>
            {busy ? 'Uploading…' : 'Upload'}
          </Button>
        </Can>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>PDF, JPEG or PNG up to 10 MB — Aadhaar, PAN, bank proof, GST certificate, ITR, address proof.</div>
      {msg && <div style={{ fontSize: 12, marginBottom: 8 }}>{msg}</div>}
      {docs.map(d => (
        <div key={d.id} style={{ borderTop: '1px solid var(--border)', padding: '8px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <FileText size={14} />
            <span style={{ flex: 1 }}>{d.original_filename}</span>
            {d.classification && <Badge size="sm" variant="neutral">{d.classification.replace(/_/g, ' ')}</Badge>}
            <Badge size="sm" variant={d.status === 'extracted' ? 'success' : d.status === 'manual_review' ? 'warning' : 'info'}>{d.status.replace(/_/g, ' ')}</Badge>
            <Button size="sm" variant="ghost" onClick={() => (open === d.id ? setOpen(null) : openDoc(d.id))}>{open === d.id ? 'Hide' : 'Review'}</Button>
          </div>
          {open === d.id && (
            <div style={{ marginTop: 8, paddingLeft: 22 }}>
              {d.status === 'manual_review' && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No AI extraction configured — enter values in the requirements form.</div>}
              {cands.map(c => (
                <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, padding: '4px 0' }}>
                  <span style={{ width: 160, color: 'var(--text-secondary)' }}>{c.field_key.replace(/_/g, ' ')}</span>
                  <span style={{ flex: 1, fontFamily: 'var(--mono)' }}>{c.value}</span>
                  <Badge size="sm" variant={BAND[c.band]}>{Math.round(c.confidence * 100)}%</Badge>
                  {c.issue && <span style={{ color: 'var(--error)' }}>{c.issue}</span>}
                  {(c.status === 'candidate' || c.status === 'conflict') ? (
                    <Can permission={PERMS.INTELLIGENCE_REVIEW}>
                      <Button size="sm" variant="secondary" icon={<Check size={12} />} onClick={() => decide(c, 'accept')}>Accept</Button>
                      <Button size="sm" variant="ghost" icon={<X size={12} />} onClick={() => decide(c, 'reject')}>Reject</Button>
                    </Can>
                  ) : <Badge size="sm" variant={c.status === 'accepted' ? 'success' : 'neutral'}>{c.status}</Badge>}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
      {!docs.length && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No documents uploaded.</div>}
    </Card>
  );
}
