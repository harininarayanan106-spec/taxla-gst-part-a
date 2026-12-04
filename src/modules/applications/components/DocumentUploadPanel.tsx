import { useCallback, useEffect, useRef, useState } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, Check, X, Eye, RefreshCw, Download, ListChecks } from 'lucide-react';
import { Card, Badge, Button } from '@/components';
import { Modal } from '@/components/feedback/Modal';
import { apiClient } from '@/services/api/api-client';
import { ENDPOINTS } from '@/services/api/endpoints';
import { documentIntelService, type ExtractionCandidate } from '@/services/api/ops.service';
import { useAuthedObjectUrl, downloadAuthed } from '@/hooks/useAuthedObjectUrl';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';

interface DocRow {
  id: number;
  original_filename: string;
  status: string;
  classification?: string | null;
  mime_type: string;
  created_at?: string;
}

const BAND: Record<string, 'success' | 'warning' | 'error'> = { high: 'success', medium: 'warning', low: 'error' };

const STATUS: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = {
  uploaded: { label: 'Uploaded', variant: 'info' },
  processing: { label: 'Reading…', variant: 'info' },
  extracted: { label: 'Data found', variant: 'success' },
  manual_review: { label: 'Check manually', variant: 'warning' },
  needs_review: { label: 'Check data', variant: 'warning' },
  accepted: { label: 'Accepted', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
  replacement_required: { label: 'Needs new file', variant: 'error' },
};

const fileUrl = (id: number) => `${ENDPOINTS.DOCUMENTS.BASE}/${id}/file`;
const pretty = (s?: string | null) => (s ? s.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()) : '');

/** Upload KYC/business documents, view them, replace them, and accept the data read from them. */
export function DocumentUploadPanel({ applicationId, onAccepted }: { applicationId: number; onAccepted?: () => void }) {
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [cands, setCands] = useState<ExtractionCandidate[]>([]);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState<number | 'new' | null>(null);
  const [viewing, setViewing] = useState<DocRow | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<DocRow | null>(null);

  const load = useCallback(async () => {
    try {
      setDocs(await apiClient<DocRow[]>(ENDPOINTS.DOCUMENTS.BASE, { params: { application_id: applicationId } }));
    } catch {
      setDocs([]);
    } finally {
      setLoaded(true);
    }
  }, [applicationId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000); // extraction status updates
    return () => clearInterval(t);
  }, [load]);

  const toggleReview = async (id: number) => {
    if (open === id) { setOpen(null); return; }
    setOpen(id);
    setCands(await documentIntelService.candidates(id).catch(() => []));
  };

  const send = async (files: File[], key: number | 'new', label: string) => {
    if (!files.length) return;
    setBusy(key);
    setMsg(null);
    try {
      for (const f of files) {
        if (f.size > 10 * 1024 * 1024) throw new Error(`${f.name} is larger than 10 MB`);
        await documentIntelService.upload(applicationId, f);
      }
      setMsg({ text: label });
      load();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Upload failed', error: true });
    } finally {
      setBusy(null);
    }
  };

  const onNewFiles = async (files: FileList | null) => {
    await send(Array.from(files ?? []), 'new', 'Uploaded. The data is being read in the background.');
    if (input.current) input.current.value = '';
  };

  const startReplace = (d: DocRow) => {
    replacing.current = d;
    replaceInput.current?.click();
  };

  const onReplaceFile = async (files: FileList | null) => {
    const d = replacing.current;
    if (d && files?.length) {
      await send([files[0]], d.id, `New file uploaded for "${d.original_filename}". The newest file is used from now on.`);
    }
    replacing.current = null;
    if (replaceInput.current) replaceInput.current.value = '';
  };

  const decide = async (c: ExtractionCandidate, d: 'accept' | 'reject') => {
    await documentIntelService.decide(c.id, d);
    if (open) setCands(await documentIntelService.candidates(open));
    if (d === 'accept') onAccepted?.();
  };

  // Newest first; when a type was uploaded again, mark the older copies.
  const sorted = [...docs].sort((a, b) => b.id - a.id);
  const seenType = new Set<string>();
  const isOlder = (d: DocRow) => {
    if (!d.classification) return false;
    if (seenType.has(d.classification)) return true;
    seenType.add(d.classification);
    return false;
  };
  const olderFlags = new Map(sorted.map(d => [d.id, isOlder(d)]));

  return (
    <Card pad={false}>
      <div className="doc-head">
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Documents</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            PDF, JPG or PNG up to 10 MB — Aadhaar, PAN, bank proof, GST certificate, ITR, address proof.
          </p>
        </div>
        <Can permission={PERMS.DOCUMENTS_UPLOAD}>
          <input ref={input} type="file" accept="application/pdf,image/jpeg,image/png" multiple hidden onChange={e => onNewFiles(e.target.files)} />
          <input ref={replaceInput} type="file" accept="application/pdf,image/jpeg,image/png" hidden onChange={e => onReplaceFile(e.target.files)} />
          <Button variant="primary" icon={<UploadCloud size={15} />} disabled={busy != null} onClick={() => input.current?.click()}>
            {busy === 'new' ? 'Uploading…' : 'Upload documents'}
          </Button>
        </Can>
      </div>

      {msg && <div className={`doc-msg ${msg.error ? 'is-error' : ''}`}>{msg.text}</div>}

      {loaded && sorted.length === 0 && (
        <div className="doc-empty">
          <UploadCloud size={28} />
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No documents yet</div>
          <div>Upload the customer's Aadhaar, PAN and bank proof to get started.</div>
        </div>
      )}

      {sorted.map(d => {
        const st = STATUS[d.status] ?? { label: pretty(d.status), variant: 'neutral' as const };
        const older = olderFlags.get(d.id);
        const isImage = d.mime_type?.startsWith('image/');
        return (
          <div key={d.id} className={`doc-row ${older ? 'is-older' : ''}`}>
            <div className="doc-main">
              <span className="doc-icon">{isImage ? <ImageIcon size={18} /> : <FileText size={18} />}</span>
              <div className="doc-name">
                <button type="button" className="doc-title" onClick={() => setViewing(d)} title="View document">
                  {d.classification ? pretty(d.classification) : d.original_filename}
                </button>
                <div className="doc-sub">
                  {d.classification ? d.original_filename : 'Type not detected yet'}
                  {d.created_at ? ` · ${new Date(d.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}` : ''}
                </div>
              </div>
              {older ? <Badge size="sm" variant="neutral">Older version</Badge> : <Badge size="sm" variant={st.variant}>{st.label}</Badge>}

              <div className="doc-actions">
                <button type="button" className="doc-btn" onClick={() => setViewing(d)} title="View">
                  <Eye size={15} /> <span>View</span>
                </button>
                <Can permission={PERMS.DOCUMENTS_UPLOAD}>
                  <button type="button" className="doc-btn" onClick={() => startReplace(d)} disabled={busy != null} title="Upload a new file to replace this one">
                    <RefreshCw size={15} className={busy === d.id ? 'spin' : ''} /> <span>{busy === d.id ? 'Uploading…' : 'Re-upload'}</span>
                  </button>
                </Can>
                <button type="button" className={`doc-btn ${open === d.id ? 'is-on' : ''}`} onClick={() => toggleReview(d.id)} title="Data read from this document">
                  <ListChecks size={15} /> <span>{open === d.id ? 'Hide data' : 'Check data'}</span>
                </button>
              </div>
            </div>

            {open === d.id && (
              <div className="doc-cands">
                {d.status === 'manual_review' && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Automatic reading is not set up — type the values into the application form.
                  </div>
                )}
                {d.status !== 'manual_review' && cands.length === 0 && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No data found in this document yet.</div>
                )}
                {cands.map(c => (
                  <div key={c.id} className="doc-cand">
                    <span className="doc-cand-key">{pretty(c.field_key)}</span>
                    <span className="doc-cand-val">{c.value}</span>
                    <Badge size="sm" variant={BAND[c.band]}>{Math.round(c.confidence * 100)}% sure</Badge>
                    {c.issue && <span style={{ color: 'var(--error)' }}>{c.issue}</span>}
                    {(c.status === 'candidate' || c.status === 'conflict') ? (
                      <Can permission={PERMS.INTELLIGENCE_REVIEW}>
                        <Button size="sm" variant="secondary" icon={<Check size={12} />} onClick={() => decide(c, 'accept')}>Use</Button>
                        <Button size="sm" variant="ghost" icon={<X size={12} />} onClick={() => decide(c, 'reject')}>Ignore</Button>
                      </Can>
                    ) : <Badge size="sm" variant={c.status === 'accepted' ? 'success' : 'neutral'}>{c.status === 'accepted' ? 'Used' : c.status}</Badge>}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <DocumentViewer
        doc={viewing}
        onClose={() => setViewing(null)}
        onReplace={d => { setViewing(null); startReplace(d); }}
      />
    </Card>
  );
}

/** Preview a document (PDF or image) in a pop-up, with download and re-upload. */
function DocumentViewer({ doc, onClose, onReplace }: { doc: DocRow | null; onClose: () => void; onReplace: (d: DocRow) => void }) {
  const { url, error } = useAuthedObjectUrl(doc ? fileUrl(doc.id) : null);
  if (!doc) return null;
  const isImage = doc.mime_type?.startsWith('image/');
  const isPdf = doc.mime_type === 'application/pdf';
  return (
    <Modal
      open
      onClose={onClose}
      title={doc.classification ? `${pretty(doc.classification)} — ${doc.original_filename}` : doc.original_filename}
      width={900}
      footer={
        <>
          <Button variant="ghost" icon={<Download size={14} />} onClick={() => downloadAuthed(fileUrl(doc.id), doc.original_filename)}>
            Download
          </Button>
          <Can permission={PERMS.DOCUMENTS_UPLOAD}>
            <Button variant="secondary" icon={<RefreshCw size={14} />} onClick={() => onReplace(doc)}>Re-upload</Button>
          </Can>
          <Button variant="primary" onClick={onClose}>Close</Button>
        </>
      }
    >
      {error && <div style={{ color: 'var(--error)', fontSize: 13 }}>Could not open the file: {error}</div>}
      {!error && !url && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Opening…</div>}
      {url && isImage && <img src={url} alt={doc.original_filename} style={{ maxWidth: '100%', display: 'block', margin: '0 auto', borderRadius: 6 }} />}
      {url && isPdf && <iframe src={url} title={doc.original_filename} style={{ width: '100%', height: '65vh', border: 'none', borderRadius: 6 }} />}
      {url && !isImage && !isPdf && (
        <div style={{ fontSize: 13 }}>This file type can't be previewed. Use Download to open it.</div>
      )}
    </Modal>
  );
}
