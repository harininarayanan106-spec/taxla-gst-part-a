
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Phone, Mail, Building2, MapPin, Plus, MessageSquare, Smartphone, ShieldCheck, FileText, Users } from 'lucide-react';
import { Card, Badge, Button, Avatar, PageHeader, TableContainer } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { customers, getEmployee, applications, stageLabels, documents, messages, conversations } from '../../../data/mockData';
import { ENABLE_WHATSAPP, ENABLE_PROCESSING_QUEUE } from '../../../config/features';
import { RecordFallback } from '../../../components/feedback/RecordFallback';
import { useDatabaseSync } from '../../../hooks/useDatabaseSync';

export function CustomerProfile() {
  const { customerId } = useParams();
  const navigate = useNavigate();
  // Hooks must run before the early not-found return (Rules of Hooks).
  const [tab, setTab] = useState('overview');
  // Re-render when data loads, so a full page reload doesn't show "not found" too early.
  const { sync, retry } = useDatabaseSync();
  // Customer IDs are backend UUIDs; use the route param as-is.
  const customer = customerId ? customers.find(c => c.id === customerId) : undefined;

  if (!customer) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Customers', to: '/customers' }, { label: 'Customer Profile' }]}
          title="Customer Profile"
        />
        <RecordFallback
          loaded={sync !== null}
          error={sync?.customersError}
          noun="customer"
          onRetry={retry}
          notFound={
            <EmptyState
              icon={<Users size={48} />}
              title="Customer Not Found"
              description="The requested customer record does not exist or has been removed."
              action={<Button variant="primary" onClick={() => navigate('/customers')}>Back to Customers</Button>}
            />
          }
        />
      </div>
    );
  }

  const emp = getEmployee(customer.assignedTo) ?? {
    name: 'Unassigned',
    initials: 'U',
    role: 'Not assigned',
  };

  const custApps = applications.filter(a => a.customerId === customer.id);
  const conv = conversations.find(c => c.customerId === customer.id || c.name === customer.name);
  const custAppIds = new Set(custApps.map(a => a.id));
  const custDocs = documents.filter(d => custAppIds.has(d.appId));

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Customers', to: '/customers' }, { label: customer.name }]}
        title={customer.name}
        subtitle={`${customer.business} · ${customer.city}`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            {ENABLE_WHATSAPP && (
              <Button variant="secondary" icon={<MessageSquare size={16} />} onClick={() => navigate('/inbox')}>
                WhatsApp Stream
              </Button>
            )}
            <Button variant="primary" icon={<Plus size={16} />} onClick={() => navigate('/applications/new')}>
              New Application
            </Button>
          </div>
        }
      />

      <div className="tabs" style={{ marginBottom: 20 }}>
        {['Overview', 'Applications', 'Communications', 'Documents', 'Activity'].map(t => (
          <button
            key={t.toLowerCase()}
            className={`tab ${tab === t.toLowerCase() ? 'active' : ''}`}
            onClick={() => setTab(t.toLowerCase())}
          >
            {t}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        <div>
          {tab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600 }}>Client Contact & Compliance Profile</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--success)' }}>
                    <ShieldCheck size={14} /> Identity Verified
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Info icon={<Phone size={14} />} label="WhatsApp Phone" value={customer.phone} />
                  <Info icon={<Mail size={14} />} label="Official Email" value={customer.email} />
                  <Info icon={<Building2 size={14} />} label="Registered Enterprise" value={customer.business} />
                  <Info icon={<MapPin size={14} />} label="City / Region" value={customer.city} />
                  <Info label="Masked Enterprise PAN" value="AAAFM****E" />
                  <Info label="Masked Authorised Aadhaar" value="XXXX-XXXX-9142" />
                </div>
              </Card>

              {/* Communication Channel */}
              <Card style={{ border: '1px solid var(--border)', background: 'var(--surface-1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Smartphone size={16} style={{ color: '#218653' }} />
                  <h4 style={{ fontSize: 13, fontWeight: 600 }}>Preferred Intake Channel: WhatsApp</h4>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Customer actively submits documents via WhatsApp Business API (+91 90040 55219). All uploaded files are routed to the Document Processing Queue.
                </p>
              </Card>
            </div>
          )}

          {tab === 'applications' && (
            <TableContainer>
              <table className="table">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Service</th>
                    <th>Collection Mode</th>
                    <th>Stage</th>
                    <th>Payment</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {custApps.map(app => (
                    <tr key={app.id} className="clickable" onClick={() => navigate(`/applications/${app.id}`)}>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 }}>{app.ref}</td>
                      <td>{app.service}</td>
                      <td>
                        <Badge variant="orange" size="sm">
                          {app.collectionMethod === 'document_first' ? 'Document-First (WhatsApp)' : 'Form-First'}
                        </Badge>
                      </td>
                      <td>
                        <Badge variant="neutral" size="sm">
                          {stageLabels[app.stage]}
                        </Badge>
                      </td>
                      <td>
                        <Badge variant={app.paymentStatus === 'paid' ? 'success' : 'warning'} size="sm">
                          {app.paymentStatus}
                        </Badge>
                      </td>
                      <td>
                        <Link to={`/applications/${app.id}`} style={{ fontSize: 12, color: 'var(--orange-deep)', fontWeight: 600 }}>
                          Open →
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {custApps.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
                        No statutory applications found for this client.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </TableContainer>
          )}

          {tab === 'communications' && (
            <Card pad={false}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: 14, fontWeight: 600 }}>WhatsApp Communication Timeline</h3>
                {ENABLE_WHATSAPP && (
                  <Button variant="secondary" size="sm" onClick={() => navigate('/inbox')}>
                    Open in Inbox →
                  </Button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {messages.filter(m => conv && m.conversationId === conv.id).length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                    No WhatsApp messages recorded for this customer yet.
                  </div>
                ) : (
                  messages
                    .filter(m => conv && m.conversationId === conv.id)
                    .map((msg, idx) => (
                      <div key={idx} style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10 }}>
                        <Smartphone size={16} style={{ color: '#218653', marginTop: 2, flexShrink: 0 }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{msg.senderName}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{msg.text}</div>
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{msg.time}</span>
                      </div>
                    ))
                )}
              </div>
            </Card>
          )}

          {tab === 'documents' && (
            <Card pad={false}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: 14, fontWeight: 600 }}>Uploaded Documents</h3>
              </div>
              <div style={{ padding: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {custDocs.length === 0 ? (
                    <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                      No documents uploaded for this customer yet.
                    </div>
                  ) : (
                    custDocs.map((doc, i) => (
                      <div key={i} style={{ padding: 10, background: 'var(--surface-1)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <FileText size={16} style={{ color: 'var(--orange-deep)' }} />
                          <span style={{ fontSize: 13, fontWeight: 500 }}>{doc.name}</span>
                        </div>
                        {ENABLE_PROCESSING_QUEUE && (
                          <Button variant="ghost" size="sm" onClick={() => navigate('/documents/queue')}>
                            Inspect in Queue
                          </Button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </Card>
          )}

          {tab === 'activity' && (
            <Card pad>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Customer profile updated on {customer.lastActivity || 'recent'}. {custApps.length > 0 ? `${custApps.length} active application(s) linked.` : 'No applications linked yet.'}
              </div>
            </Card>
          )}
        </div>

        {/* Right Info Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Assigned Account Manager</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar initials={emp.initials} size={36} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{emp.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{emp.role}</div>
              </div>
            </div>
          </Card>

          <Card>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Statutory Compliance Summary</h3>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Enterprise constitution verified as Limited Liability Partnership. All data retained per ISO 27001 statutory standards.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, textTransform: 'uppercase' }}>
        {icon}{label}
      </div>
      <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>{value}</div>
    </div>
  );
}
