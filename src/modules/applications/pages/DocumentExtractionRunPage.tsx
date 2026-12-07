import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Sparkles, CheckCircle2, AlertTriangle, Loader2, ScanSearch, PencilLine, RefreshCw, FileText } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '@/components';
import { apiClient } from '@/services/api/api-client';
import { ENDPOINTS } from '@/services/api/endpoints';
import { documentIntelService } from '@/services/api/ops.service';
import { hasPermission, PERMS } from '@/services/api/permissions';
import {
  autofillService, docTypeLabel, pct, type AcceptHighResult, type AutofillField,
} from '@/services/api/autofill.service';
import { labelForField } from '@/modules/msme/constants/udyamFields';
import '@/styles/docextract.css';

interface DocRow { id: number; original_filename: string; status: string; classification?: string | null }

type DocState = 'waiting' | 'reading' | 'done' | 'manual' | 'failed' | 'timeout';
interface Row { doc: DocRow; state: DocState; docType: string | null; conf: number | null; fields: number; error?: string | null }
type Phase = 'idle' | 'starting' | 'reading' | 'filling' | 'done' | 'error';

const POLL_MS = 2500;
const DOC_TIMEOUT_MS = 7 * 60 * 1000; // the engine reads 2 documents at a time; the rest wait in line
const STATE_UI: Record<DocState, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = {
  waiting: { label: 'Waiting', variant: 'neutral' },
  reading: { label: 'Reading…', variant: 'info' },
  done: { label: 'Data found', variant: 'success' },
  manual: { label: 'Nothing readable', variant: 'warning' },
  failed: { label: 'Could not read', variant: 'error' },
  timeout: { label: 'Still running', variant: 'warning' },
};
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/**
 * "Start document AI extraction": re-reads every document of the application with the DocExtract engine
 * (OCR + Gemini cross-check), waits for each, then fills EMPTY form fields with values the documents are
 * sure about. Typed values are never replaced here; everything else goes to the review page.
 */
export function DocumentExtractionRunPage() {
  const { applicationId } = useParams();
  const appId = Number(applicationId);
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const [phase, setPhase] = useState<Phase>('idle');
  const [rows, setRows] = useState<Row[]>([]);
  const [result, setResult] = useState<AcceptHighResult | null>(null);
  const [review, setReview] = useState<AutofillField[]>([]);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);
  const alive = useRef(true);
  const canExtract = hasPermission('intelligence.extract');
  const canFill = hasPermission(PERMS.INTELLIGENCE_REVIEW) || hasPermission(PERMS.REQUIREMENTS_EDIT);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  const patch = (id: number, p: Partial<Row>) => {
    if (alive.current) setRows(rs => rs.map(r => (r.doc.id === id ? { ...r, ...p } : r)));
  };

  const waitFor = useCallback(async (doc: DocRow, prevRunId: number | null) => {
    const t0 = Date.now();
    while (alive.current && Date.now() - t0 < DOC_TIMEOUT_MS) {
      await sleep(POLL_MS);
      try {
        const ex = await autofillService.extraction(doc.id);
        const r = ex.run;
        if (!r || r.id === prevRunId || r.status === 'processing' || ex.status === 'processing') continue;
        const mapped = ex.candidates.filter(c => c.status !== 'info' && c.status !== 'superseded').length;
        const state: DocState = ex.status === 'failed' || r.status === 'failed' ? 'failed'
          : ex.status === 'manual_review' ? 'manual' : 'done';
        patch(doc.id, { state, docType: ex.doc_type, conf: ex.type_confidence, fields: mapped, error: r.error });
        return;
      } catch {
        /* transient: keep polling */
      }
    }
    patch(doc.id, { state: 'timeout' });
  }, []);

  const run = useCallback(async () => {
    setPhase('starting');
    setError(null);
    setResult(null);
    setReview([]);
    try {
      const docs = await apiClient<DocRow[]>(ENDPOINTS.DOCUMENTS.BASE, { params: { application_id: appId } });
      if (!alive.current) return;
      if (!docs.length) {
        setRows([]);
        setPhase('error');
        setError('This application has no documents yet. Upload them on the Documents tab first.');
        return;
      }
      setRows(docs.map(d => ({ doc: d, state: 'waiting', docType: null, conf: null, fields: 0 })));
      setPhase('reading');
      // Remember each document's last run so we wait for the NEW run, then start all of them.
      const prev = await Promise.all(docs.map(d => autofillService.extraction(d.id).then(x => x.run?.id ?? null).catch(() => null)));
      await Promise.all(docs.map(async (d, i) => {
        try {
          const res = await documentIntelService.reExtract(d.id) as { already_running?: boolean };
          patch(d.id, { state: 'reading' });
          // Already being read: wait for THAT run instead of a new one.
          await waitFor(d, res?.already_running ? null : prev[i]);
        } catch (e: any) {
          patch(d.id, { state: 'failed', error: e?.message || 'Could not start reading' });
        }
      }));
      if (!alive.current) return;
      qc.invalidateQueries({ queryKey: ['app-documents', appId] });

      setPhase('filling');
      if (canFill) setResult(await autofillService.applyToForm(appId, false)); // high confidence only, empty fields only
      const view = await autofillService.view(appId);
      if (!alive.current) return;
      setReview(view.fields.filter(f => f.state !== 'same'));
      qc.invalidateQueries({ queryKey: ['autofill', appId] });
      qc.invalidateQueries({ queryKey: ['requirements'] });
      setPhase('done');
    } catch (e: any) {
      if (!alive.current) return;
      setError(e?.message || 'Extraction failed');
      setPhase('error');
    }
  }, [appId, canFill, qc, waitFor]);

  useEffect(() => {
    if (started.current || !Number.isFinite(appId) || !canExtract) return;
    if ((location.state as { autoStart?: boolean } | null)?.autoStart) {
      started.current = true;
      navigate(location.pathname, { replace: true, state: null }); // a reload must not run it again
      run();
    }
  }, [appId, canExtract, location.pathname, location.state, navigate, run]);

  const busy = phase === 'starting' || phase === 'reading' || phase === 'filling';
  const doneCount = rows.filter(r => !['waiting', 'reading'].includes(r.state)).length;
  const progress = phase === 'done' ? 100 : rows.length ? Math.round((doneCount / rows.length) * 100) : 0;

  return (
    <div>
      <PageHeader
        title="Document AI extraction"
        subtitle="Reads every uploaded document (OCR + Gemini check), then fills empty form fields with values the documents are sure about. Nothing a person typed is replaced."
        back={`/applications/${appId}?tab=documents`}
        actions={
          <Button variant="primary" icon={busy ? <Loader2 size={15} className="dx-spin" /> : <Sparkles size={15} />}
            disabled={busy || !canExtract} onClick={() => { started.current = true; run(); }}>
            {busy ? 'Running…' : phase === 'idle' ? 'Start extraction' : 'Run again'}
          </Button>
        }
      />

      {!canExtract && <Card><div className="dx-error">You do not have permission to run document extraction.</div></Card>}
      {error && <Card><div className="dx-error" role="alert">{error}</div></Card>}

      {rows.length > 0 && (
        <Card pad={false}>
          <div className="dx-run-head">
            <strong>
              {phase === 'reading' ? `Reading documents… ${doneCount} of ${rows.length}`
                : phase === 'filling' ? 'Filling the application form…'
                  : phase === 'done' ? 'Extraction finished' : 'Preparing…'}
            </strong>
            <div className="dx-progress" role="progressbar" aria-label="Extraction progress"
              aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
          {rows.map(r => (
            <div key={r.doc.id} className="dx-run-row">
              <FileText size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="dx-run-name">{r.doc.original_filename}</div>
                <div className="dx-meta">
                  {r.docType ? `${docTypeLabel(r.docType)}${r.conf != null ? ` · ${pct(r.conf)}` : ''}` : 'Type not detected yet'}
                  {r.state === 'done' ? ` · ${r.fields} value${r.fields === 1 ? '' : 's'} found` : ''}
                  {r.error ? ` · ${r.error}` : ''}
                </div>
              </div>
              <Badge variant={STATE_UI[r.state].variant}>{STATE_UI[r.state].label}</Badge>
            </div>
          ))}
        </Card>
      )}

      {phase === 'done' && (
        <Card>
          <div className="dx-run-result">
            <CheckCircle2 size={20} style={{ color: 'var(--success)', flexShrink: 0 }} />
            <div>
              {canFill ? (
                <strong>Filled {result?.applied.length ?? 0} field{result?.applied.length === 1 ? '' : 's'} in the application form.</strong>
              ) : (
                <strong>Extraction finished. Someone with review rights must accept the values.</strong>
              )}
              {!!result?.applied.length && (
                <div className="dx-meta">{result.applied.map(k => labelForField(k)).join(', ')}</div>
              )}
            </div>
          </div>
          {review.length > 0 && (
            <div className="dx-banner" style={{ marginTop: 12 }}>
              <AlertTriangle size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
              {review.length} value{review.length === 1 ? ' needs' : 's need'} a quick look (medium confidence, differs from the form, or documents disagree):{' '}
              {review.slice(0, 8).map(f => labelForField(f.field_key)).join(', ')}{review.length > 8 ? '…' : ''}
            </div>
          )}
          <div className="dx-head-actions" style={{ justifyContent: 'flex-start', marginTop: 12 }}>
            <Button variant="primary" icon={<ScanSearch size={15} />} onClick={() => navigate(`/applications/${appId}/auto-fill-review`)}>
              Review values{review.length ? ` (${review.length})` : ''}
            </Button>
            <Button variant="secondary" icon={<PencilLine size={15} />} onClick={() => navigate(`/applications/${appId}/requirements`)}>
              Open requirement form
            </Button>
            <Button variant="ghost" icon={<RefreshCw size={15} />} onClick={() => navigate(`/applications/${appId}?tab=documents`)}>
              Back to documents
            </Button>
          </div>
        </Card>
      )}

      {phase === 'idle' && rows.length === 0 && canExtract && (
        <Card>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Press <strong>Start extraction</strong> to read all documents of this application and fill the requirement form.
          </p>
        </Card>
      )}
    </div>
  );
}
