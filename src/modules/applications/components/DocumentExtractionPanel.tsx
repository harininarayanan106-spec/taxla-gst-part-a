import { useRef, useState, type DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  UploadCloud, FileText, Image as ImageIcon, Check, X, Eye, RefreshCw, ListChecks, Sparkles, Wand2, ScanSearch,
  Pencil, Replace, Trash2,
} from 'lucide-react';
import { Card, Badge, Button } from '@/components';
import { apiClient } from '@/services/api/api-client';
import { ENDPOINTS } from '@/services/api/endpoints';
import { documentIntelService } from '@/services/api/ops.service';
import {
  autofillService, docTypeLabel, needsConfirmation, pct,
  type AcceptHighResult, type AutofillCandidate, type ExtractionStatus,
} from '@/services/api/autofill.service';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';
import { labelForField } from '@/modules/msme/constants/udyamFields';
import { DocumentBoxViewer } from './DocumentBoxViewer';
import { DeleteDocumentModal, EditDocumentModal } from './DocumentManageModals';
import '@/styles/docextract.css';

interface DocRow {
  id: number;
  original_filename: string;
  status: string;
  classification?: string | null;
  mime_type: string;
  created_at?: string;
}

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png'];
const BAND: Record<string, 'success' | 'warning' | 'error'> = { high: 'success', medium: 'warning', low: 'error' };
const STATUS: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = {
  uploaded: { label: 'Waiting', variant: 'info' },
  processing: { label: 'Reading…', variant: 'info' },
  extracted: { label: 'Data found', variant: 'success' },
  manual_review: { label: 'Check manually', variant: 'warning' },
  failed: { label: 'Could not read', variant: 'error' },
  accepted: { label: 'Accepted', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
  replacement_required: { label: 'Needs new file', variant: 'error' },
};

/** Documents tab: upload (drag & drop), detected type + confidence, field review, auto-fill. */
export function DocumentExtractionPanel({ applicationId, applicationNumber, onAccepted }: {
  applicationId: number;
  applicationNumber?: string;
  onAccepted?: () => void;
}) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [summary, setSummary] = useState<AcceptHighResult | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [viewer, setViewer] = useState<{ doc: DocRow; highlight?: string | null } | null>(null);
  const [editing, setEditing] = useState<DocRow | null>(null);
  const [deleting, setDeleting] = useState<DocRow | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceTarget = useRef<number | null>(null);

  const docsQ = useQuery({
    queryKey: ['app-documents', applicationId],
    queryFn: () => apiClient<DocRow[]>(ENDPOINTS.DOCUMENTS.BASE, { params: { application_id: applicationId } }),
    refetchInterval: q => ((q.state.data ?? []).some(d => d.status === 'processing' || d.status === 'uploaded') ? 3000 : 15000),
  });
  const viewQ = useQuery({
    queryKey: ['autofill', applicationId],
    queryFn: () => autofillService.view(applicationId),
    refetchInterval: q => (q.state.data?.processing ? 3000 : false),
  });
  const extractionQ = useQuery({
    queryKey: ['extraction', open],
    queryFn: () => autofillService.extraction(open as number),
    enabled: open != null,
    refetchInterval: q => (q.state.data?.status === 'processing' ? 2500 : false),
  });
  const viewerQ = useQuery({
    queryKey: ['extraction', viewer?.doc.id],
    queryFn: () => autofillService.extraction(viewer!.doc.id),
    enabled: viewer != null,
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['app-documents', applicationId] });
    qc.invalidateQueries({ queryKey: ['autofill', applicationId] });
    qc.invalidateQueries({ queryKey: ['extraction'] });
  };

  const upload = async (files: File[]) => {
    if (!files.length) return;
    const bad = files.find(f => !ACCEPTED.includes(f.type) || f.size > MAX_BYTES);
    if (bad) {
      setMsg({ text: `${bad.name}: only PDF, JPG or PNG up to 10 MB can be uploaded.`, error: true });
      return;
    }
    setBusy('upload');
    setMsg(null);
    try {
      for (const f of files) await documentIntelService.upload(applicationId, f);
      setMsg({ text: `${files.length} file${files.length > 1 ? 's' : ''} uploaded. Reading the data now…` });
      refresh();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Upload failed', error: true });
    } finally {
      setBusy(null);
      if (input.current) input.current.value = '';
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    upload(Array.from(e.dataTransfer.files ?? []));
  };

  const reExtract = async (id: number) => {
    setBusy(`re:${id}`);
    try {
      await documentIntelService.reExtract(id);
      setMsg({ text: 'Reading the document again…' });
      refresh();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Could not start reading', error: true });
    } finally {
      setBusy(null);
    }
  };

  const replaceFile = async (file: File | undefined) => {
    const id = replaceTarget.current;
    if (replaceInput.current) replaceInput.current.value = '';
    replaceTarget.current = null;
    if (!file || id == null) return;
    if (!ACCEPTED.includes(file.type) || file.size > MAX_BYTES) {
      setMsg({ text: `${file.name}: only PDF, JPG or PNG up to 10 MB can be uploaded.`, error: true });
      return;
    }
    setBusy(`rep:${id}`);
    setMsg(null);
    try {
      await documentIntelService.replace(id, file);
      setMsg({ text: 'File replaced. Reading the new file now…' });
      refresh();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Could not replace the file', error: true });
    } finally {
      setBusy(null);
    }
  };

  const afterDelete = (id: number, unverified: string[]) => {
    setDeleting(null);
    if (open === id) setOpen(null);
    if (viewer?.doc.id === id) setViewer(null);
    setSummary(null);
    setMsg(unverified.length
      ? { text: `Document deleted. These fields were filled from it and are now marked as not verified — please check them: ${unverified.map(labelForField).join(', ')}.` }
      : { text: 'Document deleted.' });
    refresh();
    onAccepted?.();                      // the workspace reloads completeness, validation and warnings
  };

  const acceptHigh = async () => {
    setBusy('high');
    setSummary(null);
    try {
      const res = await autofillService.acceptHigh(applicationId);
      setSummary(res);
      if (res.applied.length) onAccepted?.();
      refresh();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Auto-fill failed', error: true });
    } finally {
      setBusy(null);
    }
  };

  const use = async (c: AutofillCandidate) => {
    setBusy(`c:${c.id}`);
    try {
      try {
        await autofillService.apply(c.id);
      } catch (err) {
        const need = needsConfirmation(err);
        if (!need) throw err;
        if (!window.confirm(`${need.message}\n\nUse the value from the document?`)) return;
        await autofillService.apply(c.id, true);
      }
      onAccepted?.();
      refresh();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Could not use this value', error: true });
    } finally {
      setBusy(null);
    }
  };

  const ignore = async (c: AutofillCandidate) => {
    setBusy(`c:${c.id}`);
    try {
      await autofillService.reject(c.id);
      refresh();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Could not ignore this value', error: true });
    } finally {
      setBusy(null);
    }
  };

  const docs = [...(docsQ.data ?? [])].sort((a, b) => b.id - a.id);
  const pending = (viewQ.data?.fields ?? []).filter(f => f.state === 'new' && f.best.band === 'high' && !f.best.issue).length;
  const reviewable = (viewQ.data?.fields ?? []).filter(f => f.state !== 'same').length;

  return (
    <Card pad={false}>
      <div className="doc-head">
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Documents</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
            PDF, JPG or PNG up to 10 MB — Aadhaar, PAN, bank proof, GST certificate, ITR, incorporation, address proof.
          </p>
        </div>
        <div className="dx-head-actions">
          <Can permission="intelligence.extract">
            <Button variant="primary" icon={<Sparkles size={15} />} disabled={!docs.length || busy != null}
              title="Read every document with AI and fill the requirement form"
              onClick={() => navigate(`/applications/${applicationId}/document-extraction`, { state: { autoStart: true } })}>
              Start document AI extraction
            </Button>
          </Can>
          <Button variant="secondary" icon={<ScanSearch size={15} />} disabled={!reviewable}
            onClick={() => navigate(`/applications/${applicationId}/auto-fill-review`)}>
            Review &amp; auto-fill{reviewable ? ` (${reviewable})` : ''}
          </Button>
          <Can permission={PERMS.INTELLIGENCE_REVIEW}>
            <Button variant="secondary" icon={<Wand2 size={15} />} disabled={!pending || busy != null} onClick={acceptHigh}
              title="Fill empty fields with values the documents are sure about">
              {busy === 'high' ? 'Filling…' : `Accept all high${pending ? ` (${pending})` : ''}`}
            </Button>
          </Can>
        </div>
      </div>

      <Can permission={PERMS.DOCUMENTS_UPLOAD}>
        <input ref={input} type="file" accept={ACCEPTED.join(',')} multiple hidden onChange={e => upload(Array.from(e.target.files ?? []))} />
        <div
          className={`dx-drop ${over ? 'is-over' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => input.current?.click()}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current?.click(); } }}
          onDragOver={e => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <UploadCloud size={22} />
          <span>{busy === 'upload' ? 'Uploading…' : 'Drop files here or click to upload — several at once is fine.'}</span>
        </div>
      </Can>

      {msg && <div className={`doc-msg ${msg.error ? 'is-error' : ''}`}>{msg.text}</div>}
      {summary && (
        <div className="dx-summary">
          <Sparkles size={13} /> Filled {summary.applied.length} field{summary.applied.length === 1 ? '' : 's'}
          {summary.applied.length ? `: ${summary.applied.map(labelForField).join(', ')}` : ''}.
          {summary.skipped.length > 0 && (
            <ul>
              {summary.skipped.map(s => <li key={s.field_key}>{labelForField(s.field_key)} — {s.reason}</li>)}
            </ul>
          )}
        </div>
      )}
      {(viewQ.data?.warnings ?? []).map(w => (
        <div key={w.field_key + w.message} className="dx-summary dx-warn">⚠ {w.message}</div>
      ))}

      {docsQ.isSuccess && docs.length === 0 && (
        <div className="doc-empty">
          <UploadCloud size={28} />
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No documents yet</div>
          <div>Upload the customer's Aadhaar, PAN and bank proof to get started.</div>
        </div>
      )}

      {docs.map(d => {
        const st = STATUS[d.status] ?? { label: d.status, variant: 'neutral' as const };
        const isImage = d.mime_type?.startsWith('image/');
        const ex: ExtractionStatus | undefined = open === d.id ? extractionQ.data : undefined;
        return (
          <div key={d.id} className="doc-row">
            <div className="doc-main">
              <span className="doc-icon">{isImage ? <ImageIcon size={18} /> : <FileText size={18} />}</span>
              <div className="doc-name">
                <button type="button" className="doc-title" onClick={() => setViewer({ doc: d })} title="View document">
                  {d.classification ? docTypeLabel(d.classification) : d.original_filename}
                </button>
                <div className="doc-sub">
                  {d.classification ? d.original_filename : 'Type not detected yet'}
                  {d.created_at ? ` · ${new Date(d.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}` : ''}
                </div>
              </div>
              <Badge size="sm" variant={st.variant}>{st.label}</Badge>
              <div className="doc-actions">
                <button type="button" className="doc-btn" onClick={() => setViewer({ doc: d })} title="View with the fields marked">
                  <Eye size={15} /> <span>View</span>
                </button>
                <Can permission={PERMS.DOCUMENTS_UPLOAD}>
                  <button type="button" className="doc-btn" onClick={() => reExtract(d.id)} disabled={busy != null || d.status === 'processing'}
                    title="Read this document again">
                    <RefreshCw size={15} className={busy === `re:${d.id}` ? 'spin' : ''} /> <span>Re-extract</span>
                  </button>
                  <button type="button" className="doc-btn" onClick={() => setEditing(d)} disabled={busy != null}
                    title="Change the file name or document type" aria-label={`Edit document ${d.id}`}>
                    <Pencil size={15} /> <span>Edit</span>
                  </button>
                  <button type="button" className="doc-btn" disabled={busy != null || d.status === 'processing'}
                    title="Upload a new file in place of this one" aria-label={`Replace file of document ${d.id}`}
                    onClick={() => { replaceTarget.current = d.id; replaceInput.current?.click(); }}>
                    <Replace size={15} className={busy === `rep:${d.id}` ? 'spin' : ''} /> <span>Replace</span>
                  </button>
                </Can>
                <Can permission={PERMS.DOCUMENTS_DELETE}>
                  <button type="button" className="doc-btn doc-btn-danger" onClick={() => setDeleting(d)}
                    disabled={busy != null || d.status === 'processing'}
                    title={d.status === 'processing' ? 'The document is being read. Delete it when reading has finished.' : 'Delete Document'}
                    aria-label={`Delete document ${d.id}`}>
                    <Trash2 size={15} /> <span>Delete</span>
                  </button>
                </Can>
                <button type="button" className={`doc-btn ${open === d.id ? 'is-on' : ''}`} onClick={() => setOpen(open === d.id ? null : d.id)}
                  title="Data read from this document">
                  <ListChecks size={15} /> <span>{open === d.id ? 'Hide data' : 'Check data'}</span>
                </button>
              </div>
            </div>

            {open === d.id && (
              <div className="doc-cands">
                {!ex && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Loading…</div>}
                {ex?.type_confidence != null && (
                  <div className="dx-meta" style={{ marginBottom: 6 }}>
                    Detected as {docTypeLabel(ex.doc_type)} · {pct(ex.type_confidence)} sure
                    {ex.run?.ocr_engine ? ` · read with ${ex.run.ocr_engine}` : ''}
                  </div>
                )}
                {ex?.run?.error && <div className="dx-error">{ex.run.error}</div>}
                {ex && d.status === 'manual_review' && !ex.run?.error && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Automatic reading is not set up — type the values into the application form.
                  </div>
                )}
                {ex && ex.candidates.length === 0 && d.status === 'extracted' && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No data found in this document.</div>
                )}
                {ex?.candidates.map(c => (
                  <div key={c.id} className="doc-cand">
                    <span className="doc-cand-key">{labelForField(c.field_key)}</span>
                    <span className="doc-cand-val">
                      {c.value}
                      {(c.issue || c.warning) && <span className="dx-warn"> — {c.issue || c.warning}</span>}
                    </span>
                    <Badge size="sm" variant={BAND[c.band]}>{pct(c.confidence)} sure</Badge>
                    {c.bbox && <button type="button" className="dx-link" onClick={() => setViewer({ doc: d, highlight: c.field_key })}>Show</button>}
                    {(c.status === 'candidate' || c.status === 'conflict') ? (
                      <Can permission={PERMS.INTELLIGENCE_REVIEW}>
                        <span className="dx-cand-actions">
                          <Button size="sm" variant="secondary" icon={<Check size={12} />} disabled={busy === `c:${c.id}`} onClick={() => use(c)}>Use</Button>
                          <Button size="sm" variant="ghost" icon={<X size={12} />} disabled={busy === `c:${c.id}`} onClick={() => ignore(c)}>Ignore</Button>
                        </span>
                      </Can>
                    ) : (
                      <Badge size="sm" variant={c.status === 'accepted' ? 'success' : 'neutral'}>
                        {c.status === 'accepted' ? 'Used' : c.status === 'superseded' ? 'Replaced' : c.status === 'rejected' ? 'Ignored' : c.status}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      <input ref={replaceInput} type="file" accept={ACCEPTED.join(',')} hidden data-testid="replace-input"
        onChange={e => replaceFile(e.target.files?.[0])} />
      <EditDocumentModal doc={editing} onClose={() => setEditing(null)}
        onSaved={m => { setEditing(null); setMsg({ text: m }); refresh(); }} />
      <DeleteDocumentModal doc={deleting} applicationId={applicationId} applicationNumber={applicationNumber}
        onClose={() => setDeleting(null)} onDeleted={afterDelete} />

      {viewer && (
        <DocumentBoxViewer
          docId={viewer.doc.id}
          title={viewer.doc.classification ? `${docTypeLabel(viewer.doc.classification)} — ${viewer.doc.original_filename}` : viewer.doc.original_filename}
          pages={viewerQ.data?.run?.pages}
          highlight={viewer.highlight}
          boxes={(viewerQ.data?.candidates ?? []).map(c => ({
            key: c.field_key, value: c.value, bbox: c.bbox, page: c.page, confidence: c.confidence, band: c.band,
          }))}
          onClose={() => setViewer(null)}
        />
      )}
    </Card>
  );
}
