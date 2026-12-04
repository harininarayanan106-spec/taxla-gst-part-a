import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2, Clock, AlertCircle, PauseCircle, Plus, ArrowRight, Search,
  ClipboardEdit, Wallet, Bot, Award, Layers, Trash2, AlertTriangle,
} from 'lucide-react';
import { Modal } from '@/components/feedback/Modal';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';
import { PageHeader, Button } from '@/components';
import { useMsmeSummary } from '../services/msme.service';
import { ClassificationCalculator } from '../components/ClassificationCalculator';
import { applicationsApi, type BackendApplication } from '@/services/api/applications.service';

// ------------------------------------------------------------------ plain-language model of a Udyam case

type BucketKey = 'draft' | 'payment' | 'live' | 'done';

/** The 4 places an application can be. Clicking a card filters the table. */
const BUCKETS: { key: BucketKey; title: string; explain: string; stages: string[]; icon: React.ReactNode }[] = [
  { key: 'draft', title: 'Draft', explain: 'Being prepared — form, documents, checks', icon: <ClipboardEdit size={18} />,
    stages: ['draft', 'requirements_pending', 'documents_pending', 'awaiting_customer', 'validation_required', 'awaiting_review'] },
  { key: 'payment', title: 'Payment', explain: 'Waiting for payment', icon: <Wallet size={18} />,
    stages: ['payment_pending'] },
  { key: 'live', title: 'Live on portal', explain: 'Ready to file or bot filing — watch live', icon: <Bot size={18} />,
    stages: ['approved', 'portal_filing', 'automation_running', 'awaiting_human', 'outcome_verification', 'failed'] },
  { key: 'done', title: 'Done', explain: 'Certificate issued', icon: <Award size={18} />,
    stages: ['completed'] },
];

/** What to do next for each stage, and which tab of the application opens. */
const NEXT_STEP: Record<string, { text: string; tab?: string; urgent?: boolean }> = {
  draft: { text: 'Fill the application form', tab: 'data' },
  requirements_pending: { text: 'Finish the application form', tab: 'data' },
  documents_pending: { text: 'Upload the documents', tab: 'documents' },
  awaiting_customer: { text: 'Waiting for the customer', tab: 'data' },
  validation_required: { text: 'Run the validation checks', tab: 'validation' },
  payment_pending: { text: 'Confirm the payment', tab: 'payment' },
  awaiting_review: { text: 'Review and approve', tab: 'approval' },
  approved: { text: 'Start portal filing', tab: 'filing' },
  portal_filing: { text: 'Bot is filing — watch live', tab: 'filing' },
  automation_running: { text: 'Bot is filing — watch live', tab: 'filing' },
  awaiting_human: { text: 'Enter the OTP / captcha now', tab: 'filing', urgent: true },
  outcome_verification: { text: 'Check the portal result', tab: 'filing', urgent: true },
  completed: { text: 'Certificate ready', tab: 'filing' },
  failed: { text: 'Filing failed — investigate', tab: 'filing', urgent: true },
  cancelled: { text: 'Cancelled' },
};

const URGENT_FIRST = ['awaiting_human', 'failed', 'outcome_verification'];

const isUdyam = (a: BackendApplication) => /udyam|msme/i.test(`${a.service_code ?? ''} ${a.service_name ?? ''}`);
const bucketOf = (stage: string): BucketKey | null => BUCKETS.find(b => b.stages.includes(stage))?.key ?? null;

// ------------------------------------------------------------------ page

export function ServiceUdyam() {
  const navigate = useNavigate();
  const summary = useMsmeSummary();
  const appsQuery = useQuery({
    queryKey: ['applications', 'all'],
    queryFn: () => applicationsApi.getApplications(),
    refetchInterval: 30000,
  });

  const queryClient = useQueryClient();
  const [toDelete, setToDelete] = useState<BackendApplication | null>(null);
  const [filter, setFilter] = useState<BucketKey | 'all'>('all');
  const [q, setQ] = useState('');

  const apps = useMemo(() => (appsQuery.data ?? []).filter(isUdyam), [appsQuery.data]);

  const counts = useMemo(() => {
    const c: Record<BucketKey, number> = { draft: 0, payment: 0, live: 0, done: 0 };
    apps.forEach(a => { const b = bucketOf(a.stage); if (b) c[b] += 1; });
    return c;
  }, [apps]);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return apps
      .filter(a => (filter === 'all' ? true : bucketOf(a.stage) === filter))
      .filter(a => !term || [a.application_number, a.customer_name, a.customer_business, a.customer_phone]
        .some(v => (v ?? '').toLowerCase().includes(term)))
      .sort((a, b) => {
        const pa = URGENT_FIRST.indexOf(a.stage), pb = URGENT_FIRST.indexOf(b.stage);
        if (pa !== pb) return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
        return new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime();
      });
  }, [apps, filter, q]);

  const loading = appsQuery.isLoading;
  const newApp = () => navigate('/applications/new?service=udyam');

  return (
    <div>
      <PageHeader
        back="/"
        title="MSME / Udyam Registration"
        subtitle="All your Udyam applications in one place."
        actions={<Button variant="primary" icon={<Plus size={16} />} onClick={newApp}>New Udyam application</Button>}
      />

      {summary.data?.portal_paused && (
        <div className="next-action tone-danger" style={{ marginBottom: 16 }}>
          <div className="next-action-icon"><PauseCircle size={20} /></div>
          <div className="next-action-body">
            <div className="next-action-title">Live Udyam filing is paused</div>
            <div className="next-action-reason">{summary.data.portal_paused_reason || 'New filings will not start until it is resumed.'}</div>
          </div>
        </div>
      )}

      {/* Cards: where the applications are (click to filter the table) */}
      <div className="udy-flow" style={{ marginBottom: 16 }}>
        <button
          type="button"
          className={`udy-flow-step udy-flow-total ${filter === 'all' ? 'is-selected' : ''} ${apps.length > 0 ? 'has-items' : ''}`}
          onClick={() => setFilter('all')}
          title="Show all MSME applications"
        >
          <span className="udy-flow-top">
            <span className="udy-flow-icon"><Layers size={18} /></span>
            <span className="udy-flow-count">{loading ? '…' : apps.length}</span>
          </span>
          <span className="udy-flow-title">Total applications</span>
          <span className="udy-flow-explain">All MSME applications</span>
        </button>
        {BUCKETS.map((b, i) => (
          <button
            key={b.key}
            type="button"
            className={`udy-flow-step ${filter === b.key ? 'is-selected' : ''} ${counts[b.key] > 0 ? 'has-items' : ''}`}
            onClick={() => setFilter(f => (f === b.key ? 'all' : b.key))}
            title={filter === b.key ? 'Click again to show all' : `Show only "${b.title}"`}
          >
            <span className="udy-flow-top">
              <span className="udy-flow-icon">{b.icon}</span>
              <span className="udy-flow-count">{loading ? '…' : counts[b.key]}</span>
            </span>
            <span className="udy-flow-title">{b.title}</span>
            <span className="udy-flow-explain">{b.explain}</span>
            {i < BUCKETS.length - 1 && <ArrowRight size={16} className="udy-flow-arrow" />}
          </button>
        ))}
      </div>

      {/* Calculator */}
      <div style={{ marginBottom: 16 }}>
        <ClassificationCalculator />
      </div>

      {/* The MSME table */}
      <section className="ws-section">
        <header className="ws-section-head" style={{ alignItems: 'center' }}>
          <div>
            <h3 className="ws-section-title">
              {filter === 'all' ? 'MSME applications' : BUCKETS.find(b => b.key === filter)!.title}
            </h3>
            {filter !== 'all' && (
              <button type="button" className="udy-link" onClick={() => setFilter('all')}>Show all MSME applications</button>
            )}
          </div>
          <div className="udy-search">
            <Search size={14} />
            <input placeholder="Search name, phone or application no." value={q} onChange={e => setQ(e.target.value)} />
          </div>
        </header>

        {appsQuery.isError && (
          <div className="ws-section-body" style={{ color: 'var(--error)', fontSize: 13 }}>
            Could not load applications: {(appsQuery.error as Error)?.message}
          </div>
        )}
        {loading && <div className="ws-section-body text-sm text-muted">Loading…</div>}

        {!loading && !appsQuery.isError && rows.length === 0 && (
          <div className="ws-section-body" style={{ textAlign: 'center', padding: 40 }}>
            <p className="text-sm text-muted" style={{ marginBottom: 12 }}>
              {apps.length === 0 ? 'No MSME applications yet.' : 'No applications match.'}
            </p>
            {apps.length === 0 && (
              <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={newApp}>Create the first one</Button>
            )}
          </div>
        )}

        {rows.length > 0 && (
          <table className="udy-table">
            <thead>
              <tr>
                <th>Business / customer</th>
                <th>Application no.</th>
                <th>Officer</th>
                <th>Created</th>
                <th>Next step</th>
                <th style={{ width: 130 }} />
              </tr>
            </thead>
            <tbody>
              {rows.map(a => {
                const step = NEXT_STEP[a.stage] ?? { text: a.stage.replace(/_/g, ' ') };
                const open = () => navigate(`/applications/${a.id}${step.tab ? `?tab=${step.tab}` : ''}`);
                const done = a.stage === 'completed';
                return (
                  <tr key={a.id} onClick={open}>
                    <td>
                      <div className="udy-cell-main">{a.customer_business || a.customer_name || `Customer #${a.customer_id}`}</div>
                      <div className="udy-cell-sub">
                        {[a.customer_business ? a.customer_name : null, a.customer_phone].filter(Boolean).join(' · ') || '—'}
                      </div>
                    </td>
                    <td className="udy-cell-mono">{a.application_number}</td>
                    <td style={{ fontSize: 13 }}>{a.assigned_to_user_name || <span className="text-muted">Unassigned</span>}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {a.created_at ? new Date(a.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td>
                      <span className={`udy-next ${step.urgent ? 'is-urgent' : done ? 'is-done' : ''}`}>
                        {step.urgent ? <AlertCircle size={14} /> : done ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                        {step.text}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <Button variant={step.urgent ? 'primary' : 'secondary'} size="sm" onClick={e => { e?.stopPropagation(); open(); }}>
                        Open
                      </Button>
                      <Can permission={PERMS.APPLICATIONS_CANCEL}>
                        <button
                          type="button"
                          className="udy-delete"
                          title="Delete application"
                          aria-label={`Delete ${a.application_number}`}
                          onClick={e => { e.stopPropagation(); setToDelete(a); }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </Can>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      <DeleteApplicationModal
        app={toDelete}
        onClose={() => setToDelete(null)}
        onDeleted={() => {
          setToDelete(null);
          queryClient.invalidateQueries({ queryKey: ['applications'] });
        }}
      />
    </div>
  );
}

/** Confirm pop-up for permanently deleting an application. */
function DeleteApplicationModal({ app, onClose, onDeleted }: {
  app: BackendApplication | null;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  if (!app) return null;

  const name = app.customer_business || app.customer_name || `Customer #${app.customer_id}`;
  const matches = typed.trim().toUpperCase() === app.application_number.toUpperCase();
  const close = () => { setTyped(''); setErr(null); onClose(); };

  const confirm = async () => {
    setBusy(true);
    setErr(null);
    try {
      await applicationsApi.deleteApplication(app.id);
      setTyped('');
      onDeleted();
    } catch (e: any) {
      setErr(e?.message || 'Could not delete. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={close}
      title="Delete application?"
      width={480}
      footer={
        <>
          <Button variant="ghost" onClick={close} disabled={busy}>Cancel</Button>
          <Button variant="danger" icon={<Trash2 size={14} />} disabled={!matches || busy} onClick={confirm}>
            {busy ? 'Deleting…' : 'Delete forever'}
          </Button>
        </>
      }
    >
      <div className="udy-del">
        <div className="udy-del-app">
          <strong>{name}</strong>
          <span>{app.application_number}</span>
        </div>
        <div className="udy-del-warn">
          <AlertTriangle size={16} />
          <span>
            This removes the application, its form data, documents, approvals and filing history.
            <strong> It cannot be undone.</strong>
          </span>
        </div>
        <label className="udy-del-label">
          Type <strong>{app.application_number}</strong> to confirm
          <input className="input" value={typed} onChange={e => setTyped(e.target.value)} placeholder={app.application_number} autoFocus />
        </label>
        {err && <div className="udy-del-err">{err}</div>}
      </div>
    </Modal>
  );
}
