import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck, UploadCloud } from 'lucide-react';
import { Button, Card } from '../../../components/ui';
import { PublicLinkError } from '../../../services/api/public-requirements.service';
import { publicDocumentsApi, type PublicDocumentList } from '../../../services/api/publicDocuments.service';
import '@/styles/docextract.css';

const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png'];
const PER_REQUEST = 1; // nginx caps public upload bodies at 11 MB (one file)

/** Client uploads documents through their requirement link. Staff review what is read from them. */
export function PublicDocumentsUpload() {
  const { token = '' } = useParams();
  const input = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<PublicDocumentList | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await publicDocumentsApi.list(token));
    } catch (e) {
      setLinkError(e instanceof PublicLinkError ? e.message : 'This link could not be opened.');
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const maxMb = data?.max_file_mb ?? 10;
  const remaining = data ? Math.max(0, data.max_documents - data.documents.length) : 0;

  const upload = async (files: File[]) => {
    if (!files.length) return;
    const bad = files.find(f => !ACCEPTED.includes(f.type) || f.size > maxMb * 1024 * 1024);
    if (bad) {
      setNotice({ ok: false, text: `${bad.name}: please upload a PDF, JPG or PNG up to ${maxMb} MB.` });
      return;
    }
    if (files.length > remaining) {
      setNotice({ ok: false, text: `You can upload ${remaining} more document${remaining === 1 ? '' : 's'} with this link.` });
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      let done = 0;
      const problems: string[] = [];
      for (let i = 0; i < files.length; i += PER_REQUEST) {
        const res = await publicDocumentsApi.upload(token, files.slice(i, i + PER_REQUEST));
        done += res.documents.length;
        problems.push(...res.errors.map(e => `${e.filename}: ${e.error}`));
      }
      setNotice({
        ok: problems.length === 0,
        text: `${done} document${done === 1 ? '' : 's'} received. Our team will check them.${problems.length ? ` Not uploaded: ${problems.join('; ')}` : ''}`,
      });
      await load();
    } catch (e) {
      setNotice({ ok: false, text: e instanceof Error ? e.message : 'Upload failed. Please try again.' });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    upload(Array.from(e.dataTransfer.files ?? []));
  };

  if (linkError) {
    return (
      <Card>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>Link not available</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{linkError}</p>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to={`/public/requirements/${encodeURIComponent(token)}`} style={{ fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={14} /> Back to the details form
          </Link>
          <strong style={{ fontSize: 16 }}>Upload your documents</strong>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
            Aadhaar, PAN card, a cancelled cheque or bank passbook, GST certificate, ITR acknowledgement,
            company/LLP certificate or partnership deed, and an electricity bill or rent agreement for the address.
            We read the details for you; our team checks everything before it is used.
          </p>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={14} /> Files are stored securely and only seen by your consultant.
          </div>
        </div>
      </Card>

      {notice && (
        <div role="status" style={{ fontSize: 13, padding: '8px 12px', borderRadius: 6, background: notice.ok ? 'var(--success-bg)' : 'var(--error-bg)', color: notice.ok ? 'var(--success)' : 'var(--error)' }}>
          {notice.text}
        </div>
      )}

      <Card pad={false}>
        <input ref={input} type="file" accept={ACCEPTED.join(',')} multiple hidden onChange={e => upload(Array.from(e.target.files ?? []))} />
        <div
          className={`dx-drop ${over ? 'is-over' : ''}`}
          role="button"
          tabIndex={0}
          aria-disabled={busy || remaining === 0}
          onClick={() => !busy && remaining > 0 && input.current?.click()}
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !busy && remaining > 0) { e.preventDefault(); input.current?.click(); } }}
          onDragOver={e => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
          style={{ padding: 28, justifyContent: 'center', flexDirection: 'column', textAlign: 'center' }}
        >
          <UploadCloud size={28} />
          <strong style={{ color: 'var(--text-primary)' }}>{busy ? 'Uploading…' : 'Tap to choose files, or drop them here'}</strong>
          <span>PDF, JPG or PNG · up to {maxMb} MB each · photos from your phone are fine</span>
        </div>
        <div style={{ padding: '0 20px 16px', display: 'flex', justifyContent: 'center' }}>
          <Button variant="primary" disabled={busy || remaining === 0} onClick={() => input.current?.click()} icon={<UploadCloud size={15} />}>
            {remaining === 0 && data ? 'Upload limit reached' : 'Choose files'}
          </Button>
        </div>
      </Card>

      <Card pad={false}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 14 }}>
          Your uploaded documents {data ? `(${data.documents.length} of ${data.max_documents})` : ''}
        </div>
        {data && data.documents.length === 0 && (
          <div className="doc-empty">No documents uploaded yet.</div>
        )}
        {data?.documents.map(d => (
          <div key={d.id} className="doc-main" style={{ borderBottom: '1px solid var(--border)' }}>
            <span className="doc-icon"><FileText size={18} /></span>
            <div className="doc-name">
              <div style={{ fontWeight: 600, fontSize: 14 }}>{d.document_type ?? d.filename}</div>
              <div className="doc-sub">{d.document_type ? d.filename : 'Received'}</div>
            </div>
            <span style={{ fontSize: 12, color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={14} /> {d.status}
            </span>
          </div>
        ))}
      </Card>
    </div>
  );
}
