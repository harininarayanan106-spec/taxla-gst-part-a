import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X, Eye, Wand2, PencilLine, AlertTriangle, FileInput } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '@/components';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';
import {
  autofillService, docTypeLabel, needsConfirmation, pct,
  type AcceptHighResult, type AutofillCandidate, type AutofillField, type FieldState,
} from '@/services/api/autofill.service';
import { SECTIONS, labelForField, stepForField } from '@/modules/msme/constants/udyamFields';
import { DocumentBoxViewer } from '../components/DocumentBoxViewer';
import '@/styles/docextract.css';

const BAND: Record<string, 'success' | 'warning' | 'error'> = { high: 'success', medium: 'warning', low: 'error' };
const STATE: Record<FieldState, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = {
  new: { label: 'Ready to fill', variant: 'info' },
  same: { label: 'Already filled', variant: 'success' },
  differs: { label: 'Differs from form', variant: 'warning' },
  conflict: { label: 'Documents disagree', variant: 'error' },
  invalid: { label: 'Failed check', variant: 'error' },
};
type Filter = 'attention' | 'all' | 'new';

const display = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : typeof v === 'object' ? '(set)' : String(v));

/** Review every value read from the application's documents and fill the form with provenance. */
export function AutoFillReviewPage() {
  const { applicationId } = useParams();
  const appId = Number(applicationId);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>('attention');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [summary, setSummary] = useState<AcceptHighResult | null>(null);
  const [viewer, setViewer] = useState<AutofillCandidate | null>(null);

  const viewQ = useQuery({
    queryKey: ['autofill', appId],
    queryFn: () => autofillService.view(appId),
    enabled: Number.isFinite(appId),
    refetchInterval: q => (q.state.data?.processing ? 3000 : false),
  });
  const viewerQ = useQuery({
    queryKey: ['extraction', viewer?.document_id],
    queryFn: () => autofillService.extraction(viewer!.document_id),
    enabled: viewer != null,
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['autofill', appId] });
    qc.invalidateQueries({ queryKey: ['extraction'] });
  };

  const fields = viewQ.data?.fields ?? [];
  const shown = fields.filter(f =>
    filter === 'all' ? true : filter === 'new' ? f.state === 'new' : f.state !== 'same');
  const grouped = useMemo(() => {
    const byStep = new Map<number, AutofillField[]>();
    for (const f of shown) {
      const step = stepForField(f.field_key) ?? 99;
      byStep.set(step, [...(byStep.get(step) ?? []), f]);
    }
    return [...byStep.entries()].sort((a, b) => a[0] - b[0]);
  }, [shown]);
  const ready = fields.filter(f => f.state === 'new' && f.best.band === 'high' && !f.best.issue).length;
  // "Apply in requirement form": every empty field with a clean value at medium confidence or better.
  const fillable = fields.filter(f => f.state === 'new' && f.best.band !== 'low' && !f.best.issue).length;

  const run = async (key: string, fn: () => Promise<unknown>, ok?: string) => {
    setBusy(key);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg({ text: ok });
      refresh();
    } catch (e: any) {
      setMsg({ text: e?.message || 'Something went wrong', error: true });
    } finally {
      setBusy(null);
    }
  };

  const use = (c: AutofillCandidate) => run(`c:${c.id}`, async () => {
    try {
      await autofillService.apply(c.id);
    } catch (err) {
      const need = needsConfirmation(err);
      if (!need) throw err;
      if (!window.confirm(`${need.message}\n\nUse "${c.value}" from ${c.document_name}?`)) return;
      await autofillService.apply(c.id, true);
    }
  }, `${labelForField(c.field_key)} filled from ${docTypeLabel(c.doc_type)}.`);

  const acceptHigh = () => run('high', async () => setSummary(await autofillService.acceptHigh(appId)));

  const applyToForm = async () => {
    setBusy('form');
    setMsg(null);
    try {
      const res = await autofillService.applyToForm(appId);
      qc.invalidateQueries({ queryKey: ['requirements'] });
      refresh();
      if (res.applied.length === 0) {
        setSummary(res);
        setMsg({ text: 'No empty field could be filled — see the reasons below.', error: true });
        return;
      }
      navigate(`/applications/${appId}/requirements`, { state: { autofilled: res.applied.length } });
    } catch (e: any) {
      setMsg({ text: e?.message || 'Could not fill the requirement form', error: true });
    } finally {
      setBusy(null);
    }
  };

  const openInForm = (key: string) => {
    const step = stepForField(key);
    navigate(`/applications/${appId}/requirements?${step != null ? `step=${step}&` : ''}field=${encodeURIComponent(key)}`);
  };

  const stepTitle = (step: number) => SECTIONS.find(s => s.step === step)?.title ?? (step === 99 ? 'Other fields' : `Step ${step + 1}`);

  return (
    <div>
      <PageHeader
        title="Review data from documents"
        subtitle="Check what was read from the uploaded documents and fill the application form. Nothing a person typed is replaced without asking."
        back={`/applications/${appId}?tab=documents`}
        actions={
          <>
            <Can permission={PERMS.INTELLIGENCE_REVIEW}>
              <Button variant="secondary" icon={<Wand2 size={15} />} disabled={!ready || busy != null} onClick={acceptHigh}>
                {busy === 'high' ? 'Filling…' : `Accept all high (${ready})`}
              </Button>
            </Can>
            <Can permission={PERMS.REQUIREMENTS_EDIT}>
              <Button variant="primary" icon={<FileInput size={15} />} disabled={!fillable || busy != null} onClick={applyToForm}
                title="Fill every empty form field that has a clean value from the documents, then open the form">
                {busy === 'form' ? 'Filling the form…' : `Apply in requirement form (${fillable})`}
              </Button>
            </Can>
          </>
        }
      />

      {viewQ.data?.processing && <div className="dx-banner">Some documents are still being read — this page updates by itself.</div>}
      {(viewQ.data?.warnings ?? []).map(w => (
        <div key={w.field_key + w.message} className="dx-banner"><AlertTriangle size={14} /> {w.message}</div>
      ))}
      {msg && <div className={`doc-msg ${msg.error ? 'is-error' : ''}`} style={{ marginBottom: 12, borderRadius: 8 }}>{msg.text}</div>}
      {summary && (
        <Card>
          <strong>Filled {summary.applied.length} field{summary.applied.length === 1 ? '' : 's'}.</strong>
          {summary.skipped.length > 0 && (
            <ul style={{ margin: '6px 0 0 18px', fontSize: 12, color: 'var(--text-muted)' }}>
              {summary.skipped.map(s => <li key={s.field_key}>{labelForField(s.field_key)} — {s.reason}</li>)}
            </ul>
          )}
        </Card>
      )}

      <div className="dx-review-bar" style={{ marginTop: 12 }}>
        <div className="dx-filters" role="tablist" aria-label="Filter fields">
          {(['attention', 'new', 'all'] as Filter[]).map(f => (
            <Button key={f} size="sm" variant={filter === f ? 'primary' : 'ghost'} onClick={() => setFilter(f)}>
              {f === 'attention' ? 'Needs a look' : f === 'new' ? 'Ready to fill' : 'All values'}
            </Button>
          ))}
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          {viewQ.data ? `${viewQ.data.documents.length} documents · ${fields.length} fields found` : 'Loading…'}
        </span>
      </div>

      {viewQ.isError && <Card><div className="dx-error">Could not load the document data.</div></Card>}
      {viewQ.isSuccess && shown.length === 0 && (
        <Card>
          <div className="doc-empty">
            <Check size={26} />
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Nothing to review here</div>
            <div>{fields.length ? 'Every value from the documents is already in the form.' : 'Upload documents on the Documents tab first.'}</div>
          </div>
        </Card>
      )}

      {grouped.map(([step, list]) => (
        <Card key={step} pad={false} className="dx-section">
          <h3>{stepTitle(step)}</h3>
          {list.map(f => (
            <div key={f.field_key} className="dx-row">
              <div className="dx-label">
                {labelForField(f.field_key)}
                <small><Badge size="sm" variant={STATE[f.state].variant}>{STATE[f.state].label}</Badge></small>
              </div>
              <div>
                <div className="dx-meta">In the form{f.current.human_entered ? ' (typed by a person)' : f.current.source_document_id ? ' (from a document)' : ''}</div>
                <div className="dx-val">{display(f.current.value)}</div>
              </div>
              <div>
                {(f.conflict ? f.candidates : [f.best]).map(c => (
                  <div key={c.id} className="dx-alt">
                    <span className="dx-val">{c.value}</span>
                    <Badge size="sm" variant={BAND[c.band]}>{pct(c.confidence)}</Badge>
                    <span className="dx-meta">
                      {docTypeLabel(c.doc_type)}{c.page ? ` · p.${c.page}` : ''}{c.client_upload ? ' · uploaded by client' : ''}
                    </span>
                    {(c.issue || c.warning) && <span className="dx-warn">{c.issue || c.warning}</span>}
                    <button type="button" className="dx-link" onClick={() => setViewer(c)}><Eye size={12} /> Source</button>
                    {f.conflict && (
                      <Can permission={PERMS.INTELLIGENCE_REVIEW}>
                        <Button size="sm" variant="secondary" disabled={busy != null} onClick={() => use(c)}>Use this value</Button>
                      </Can>
                    )}
                  </div>
                ))}
              </div>
              <div className="dx-cand-actions">
                {!f.conflict && f.state !== 'same' && (
                  <Can permission={PERMS.INTELLIGENCE_REVIEW}>
                    <Button size="sm" variant="secondary" icon={<Check size={12} />} disabled={busy != null} onClick={() => use(f.best)}>
                      {f.state === 'differs' ? 'Replace' : 'Use'}
                    </Button>
                    <Button size="sm" variant="ghost" icon={<X size={12} />} disabled={busy != null}
                      onClick={() => run(`r:${f.best.id}`, () => autofillService.reject(f.best.id))}>Ignore</Button>
                  </Can>
                )}
                <Button size="sm" variant="ghost" icon={<PencilLine size={12} />} onClick={() => openInForm(f.field_key)}>Open in form</Button>
              </div>
            </div>
          ))}
        </Card>
      ))}

      {viewer && (
        <DocumentBoxViewer
          docId={viewer.document_id}
          title={`${docTypeLabel(viewer.doc_type)} — ${viewer.document_name}`}
          pages={viewerQ.data?.run?.pages}
          highlight={viewer.field_key}
          boxes={(viewerQ.data?.candidates ?? []).map(c => ({
            key: c.field_key, value: c.value, bbox: c.bbox, page: c.page, confidence: c.confidence, band: c.band,
          }))}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  );
}
