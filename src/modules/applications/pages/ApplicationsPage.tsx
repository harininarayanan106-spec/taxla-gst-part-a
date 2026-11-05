import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Search, Smartphone, SlidersHorizontal } from 'lucide-react';
import { LinkButton, Card, PageHeader, Badge, Avatar, TableContainer, Button } from '../../../components/ui';
import { applications, getCustomer, getEmployee, stageLabels, type AppStage } from '../../../data/mockData';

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
  const [stageFilter, setStageFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [showExtendedColumns, setShowExtendedColumns] = useState(true);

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

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        <SummaryCard label="Active Applications" value="6" variant="info" />
        <SummaryCard label="Document-First (WhatsApp)" value="4" variant="orange" />
        <SummaryCard label="Awaiting Review" value="2" variant="orange" />
        <SummaryCard label="Requires Attention" value="3" variant="error" />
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
            {filtered.map(app => {
              const cust = getCustomer(app.customerId);
              const emp = getEmployee(app.assignedTo);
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
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#218653', fontWeight: 600 }}>
                            <Smartphone size={11} /> WhatsApp
                          </span>
                        ) : (
                          <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                            {app.sourceChannel || 'Web Portal'}
                          </span>
                        )}
                        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                          {app.collectionMethod === 'document_first' ? 'Document-First' : 'Form-First'}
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, fontFamily: 'var(--mono)' }}>
                          {app.requirementsProgress}%
                        </span>
                        {app.documentsComplete ? (
                          <span style={{ fontSize: 10, color: 'var(--success)' }}>● Docs Ready</span>
                        ) : (
                          <span style={{ fontSize: 10, color: 'var(--warning)' }}>● Incomplete</span>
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
                    <Badge variant={payBadgeMap[app.paymentStatus]} size="sm">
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: 14, marginBottom: 8 }}>No applications match your filters.</p>
            <button
              onClick={() => {
                setQ('');
                setStageFilter('all');
                setMethodFilter('all');
              }}
              className="btn btn-secondary btn-sm"
            >
              Clear filters
            </button>
          </div>
        )}
      </TableContainer>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant: 'info' | 'warning' | 'orange' | 'error';
}) {
  const colorMap = {
    info: 'var(--info)',
    warning: 'var(--warning)',
    orange: 'var(--orange-deep)',
    error: 'var(--error)',
  };
  return (
    <Card pad>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</div>
          <div style={{ fontSize: 24, fontWeight: 700, fontFamily: 'var(--mono)' }} className="tabular">
            {value}
          </div>
        </div>
        <div style={{ width: 8, height: 32, borderRadius: 4, background: colorMap[variant] }} />
      </div>
    </Card>
  );
}
