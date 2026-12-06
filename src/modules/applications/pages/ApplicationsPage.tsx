
import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Smartphone, SlidersHorizontal, FolderKanban, Trash2 } from 'lucide-react';
import { LinkButton, Card, PageHeader, Badge, Avatar, TableContainer, Button } from '../../../components/ui';
import { applications, getCustomer, getEmployee, stageLabels, syncDatabaseState, type AppStage } from '../../../data/mockData';
import { Can } from '../../../components/auth/Can';
import { PERMS } from '../../../services/api/permissions';
import { DeleteApplicationModal, type DeletableApplication } from '../components/DeleteApplicationModal';

const stageBadgeMap: Record<AppStage, 'orange' | 'warning' | 'error' | 'info' | 'success' | 'neutral'> = {
  draft: 'neutral',
  requirements_pending: 'neutral',
  documents_pending: 'warning',
  validation_required: 'warning',
  awaiting_customer: 'info',
  payment_pending: 'warning',
  awaiting_review: 'orange',
  approved: 'success',
  automation_running: 'info',
  awaiting_human: 'warning',
  outcome_verification: 'error',
  completed: 'success',
  failed: 'error',
  cancelled: 'neutral',
};

const payBadgeMap: Record<string, 'warning' | 'success' | 'error' | 'neutral' | 'info'> = {
  pending: 'warning',
  paid: 'success',
  failed: 'error',
  not_required: 'neutral',
  initiated: 'info',
  reconciliation_required: 'error',
};

export function ApplicationsPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [searchParams] = useSearchParams();
  // ?stage=... (e.g. from the MSME page pipeline) pre-selects the stage filter.
  const [stageFilter, setStageFilter] = useState(() => searchParams.get('stage') || 'all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [showExtendedColumns, setShowExtendedColumns] = useState(true);
  const [, setRefreshKey] = useState(0);
  const [toDelete, setToDelete] = useState<DeletableApplication | null>(null);

  useEffect(() => {
    syncDatabaseState();
    const handleUpdate = () => setRefreshKey(k => k + 1);
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, []);

  const filtered = applications.filter(a => {
    const cust = getCustomer(a.customerId);
    const match =
      q === '' ||
      a.ref.toLowerCase().includes(q.toLowerCase()) ||
      cust.name.toLowerCase().includes(q.toLowerCase()) ||
      cust.business.toLowerCase().includes(q.toLowerCase());
    const stage = stageFilter === 'all' || a.stage === stageFilter;
    const method =
      methodFilter === 'all' ||
      (methodFilter === 'whatsapp' && (a.sourceChannel === 'WhatsApp' || a.collectionMethod === 'document_first')) ||
      (methodFilter === 'document_first' && a.collectionMethod === 'document_first');
    return match && stage && method;
  });

  const activeAppsCount = applications.filter(a => !['completed', 'cancelled'].includes(a.stage)).length;
  const docFirstCount = applications.filter(a => a.sourceChannel === 'WhatsApp' || a.collectionMethod === 'document_first').length;
  const awaitingReviewCount = applications.filter(a => a.stage === 'awaiting_review').length;
  const requiresAttentionCount = applications.filter(a => ['validation_required', 'awaiting_human', 'outcome_verification', 'failed'].includes(a.stage)).length;

  return (
    <div>
      <PageHeader
        title="Applications"
        subtitle="Manage statutory service filings, document collection methods, and officer review queues."
        breadcrumbs={[{ label: 'Applications' }]}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              icon={<SlidersHorizontal size={14} />}
              onClick={() => setShowExtendedColumns(!showExtendedColumns)}
            >
              {showExtendedColumns ? 'Compact Columns' : 'Show Collection Details'}
            </Button>
            <LinkButton to="/applications/new" variant="primary" icon={<Plus size={16} />}>
              New Application
            </LinkButton>
          </div>
        }
      />

      {/* Dynamic summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        <SummaryCard label="Active Applications" value={String(activeAppsCount)} variant="info" />
        <SummaryCard label="Document-First (WhatsApp)" value={String(docFirstCount)} variant="orange" />
        <SummaryCard label="Awaiting Review" value={String(awaitingReviewCount)} variant="orange" />
        <SummaryCard label="Requires Attention" value={String(requiresAttentionCount)} variant="error" />
      </div>

      {/* Filter toolbar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: 34, width: 280 }}
            placeholder="Search by ref or customer…"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 160 }}
          value={stageFilter}
          onChange={e => setStageFilter(e.target.value)}
        >
          <option value="all">All Stages</option>
          {Object.entries(stageLabels).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>

        <select
          className="select"
          style={{ width: 'auto', minWidth: 170 }}
          value={methodFilter}
          onChange={e => setMethodFilter(e.target.value)}
        >
          <option value="all">All Collection Channels</option>
          <option value="whatsapp">WhatsApp Inbound Only</option>
          <option value="document_first">Document-First Flow</option>
        </select>

        <Badge variant="neutral" size="sm">
          {filtered.length} results
        </Badge>
      </div>

      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer</th>
              <th>Service</th>
              {showExtendedColumns && <th>Source / Collection</th>}
              <th>Stage</th>
              {showExtendedColumns && <th>Completeness</th>}
              <th>Assigned</th>
              <th>Payment</th>
              <th>Priority</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={showExtendedColumns ? 10 : 8} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <FolderKanban size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    No applications found
                  </div>
                  <div style={{ fontSize: 13, marginBottom: 16 }}>
                    {q || stageFilter !== 'all' || methodFilter !== 'all' ? 'No applications match your active filters.' : 'No statutory applications have been created yet.'}
                  </div>
                  <LinkButton to="/applications/new" variant="primary" size="sm" icon={<Plus size={14} />}>
                    Create Application
                  </LinkButton>
                </td>
              </tr>
            ) : (
              filtered.map(app => {
                const cust = getCustomer(app.customerId);
                const emp = getEmployee(app.assignedTo) ?? {
                  name: 'Unassigned',
                  initials: 'U',
                };

                return (
                  <tr key={app.id} className="clickable" onClick={() => navigate(`/applications/${app.id}`)}>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 }}>{app.ref}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{cust.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{cust.business}</div>
                    </td>
                    <td>{app.service}</td>

                    {showExtendedColumns && (
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {app.sourceChannel === 'WhatsApp' ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#1B6B44', fontWeight: 600 }}>
                              <Smartphone size={12} /> WhatsApp Inbound
                            </span>
                          ) : (
                            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                              {app.sourceChannel || 'Direct'}
                            </span>
                          )}
                          <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            {app.collectionMethod === 'document_first'
                              ? 'Doc-First (OCR)'
                              : app.collectionMethod === 'form_first'
                              ? 'Form-First'
                              : 'Hybrid'}
                          </span>
                        </div>
                      </td>
                    )}

                    <td>
                      <Badge variant={stageBadgeMap[app.stage]} size="sm">
                        {stageLabels[app.stage]}
                      </Badge>
                    </td>

                    {showExtendedColumns && (
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                            <span style={{ color: app.requirementsProgress === 100 ? 'var(--success)' : 'var(--text-secondary)' }}>
                              Req: {app.requirementsProgress}%
                            </span>
                            <span style={{ color: app.documentsComplete ? 'var(--success)' : 'var(--warning)' }}>
                              Docs: {app.documentsComplete ? '✓' : 'Pending'}
                            </span>
                          </div>
                          {app.extractedFieldsCount !== undefined && app.extractedFieldsCount > 0 && (
                            <span style={{ fontSize: 10, color: 'var(--orange-deep)', fontWeight: 500 }}>
                              {app.extractedFieldsCount} fields extracted
                            </span>
                          )}
                        </div>
                      </td>
                    )}

                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Avatar initials={emp.initials} size={24} />
                        <span style={{ fontSize: 12 }}>{emp.name.split(' ')[0]}</span>
                      </div>
                    </td>
                    <td>
                      <Badge variant={payBadgeMap[app.paymentStatus] || 'neutral'} size="sm">
                        {app.paymentStatus.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td>
                      {app.priority === 'high' ? (
                        <Badge variant="error" size="sm">High</Badge>
                      ) : app.priority === 'medium' ? (
                        <Badge variant="warning" size="sm">Medium</Badge>
                      ) : (
                        <Badge variant="neutral" size="sm">Low</Badge>
                      )}
                    </td>
                    <td>
                      <Link
                        to={`/applications/${app.id}`}
                        style={{ fontSize: 12, color: 'var(--orange-deep)', fontWeight: 600 }}
                        onClick={e => e.stopPropagation()}
                      >
                        Workspace →
                      </Link>
                      <Can permission={PERMS.APPLICATIONS_CANCEL}>
                        <button
                          type="button"
                          className="udy-delete"
                          title="Delete Application"
                          aria-label={`Delete Application ${app.ref}`}
                          onClick={e => {
                            e.stopPropagation();
                            setToDelete({ id: app.id, application_number: app.ref, name: cust.name || cust.business });
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </Can>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableContainer>

      <DeleteApplicationModal
        app={toDelete}
        onClose={() => setToDelete(null)}
        onDeleted={id => {
          setToDelete(null);
          // The server confirmed: drop the row now (summary cards, filters and counts recompute), then reload.
          const i = applications.findIndex(a => a.id === id);
          if (i >= 0) applications.splice(i, 1);
          setRefreshKey(k => k + 1);
          void syncDatabaseState(); // reload the list from the server (also refreshes the summary cards)
        }}
      />
    </div>
  );
}

function SummaryCard({ label, value, variant }: { label: string; value: string; variant: 'info' | 'warning' | 'orange' | 'error' }) {
  const bgMap = { info: 'var(--info-bg)', warning: 'var(--warning-bg)', orange: 'var(--orange-tint)', error: 'var(--error-bg)' };
  const colorMap = { info: 'var(--info)', warning: 'var(--warning)', orange: 'var(--orange-deep)', error: 'var(--error)' };
  return (
    <Card style={{ borderLeft: `3px solid ${colorMap[variant]}` }}>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 600, color: colorMap[variant], fontFamily: 'var(--mono)' }} className="tabular">{value}</div>
    </Card>
  );
}
