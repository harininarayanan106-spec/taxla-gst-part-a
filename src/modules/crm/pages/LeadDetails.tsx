import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Phone, Mail, Building2, MessageSquare,
  Smartphone, CheckCircle2, FolderKanban
} from 'lucide-react';
import { Card, Badge, Button, Avatar, PageHeader } from '../../../components/ui';
import { leads, getEmployee, getCustomer, getApplication } from '../../../data/mockData';
import { ENABLE_WHATSAPP } from '../../../config/features';

export function LeadDetails() {
  const { leadId } = useParams();
  const navigate = useNavigate();
  const lead = leads.find(l => l.id === leadId) || leads[0];
  const emp = getEmployee(lead.assignedTo);
  const linkedCustomer = lead.customerId ? getCustomer(lead.customerId) : null;
  const linkedApp = getApplication('a3'); // TX-2026-0155 for Rajesh Gupta / Pooja Bhatt
  const [tab, setTab] = useState('overview');

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Leads', to: '/leads' }, { label: lead.name }]}
        title={lead.name}
        subtitle={`${lead.business} · ${lead.service}`}
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {lead.source === 'WhatsApp' && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', background: '#E6F4EE', color: '#218653', borderRadius: 'var(--radius-md)', fontSize: 12, fontWeight: 600 }}>
                <Smartphone size={13} /> WhatsApp Origin
              </span>
            )}
            {ENABLE_WHATSAPP && (
              <Button variant="secondary" icon={<MessageSquare size={16} />} onClick={() => navigate('/inbox')}>
                Open Chat
              </Button>
            )}
            {linkedApp && (
              <Button variant="primary" icon={<FolderKanban size={16} />} onClick={() => navigate(`/applications/${linkedApp.id}`)}>
                Open Application ({linkedApp.ref})
              </Button>
            )}
          </div>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        <div>
          <div style={{ marginBottom: 16 }}>
            <div className="tabs">
              {['Overview', 'Qualification Answers', 'CRM Creation History', 'Activity', 'Notes'].map(t => (
                <button
                  key={t.toLowerCase()}
                  className={`tab ${tab === t.toLowerCase() ? 'active' : ''}`}
                  onClick={() => setTab(t.toLowerCase())}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {tab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <Card>
                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Contact Information</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Info icon={<Phone size={14} />} label="Phone" value={lead.phone} />
                  <Info icon={<Mail size={14} />} label="Email" value={lead.email} />
                  <Info icon={<Building2 size={14} />} label="Business" value={lead.business} />
                  <Info label="Source" value={lead.source} />
                  <Info label="Service Interest" value={lead.service} />
                  <Info label="Qualification Status" value={lead.status} />
                </div>
                {linkedCustomer && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Linked Customer Profile</div>
                    <Link to={`/customers/${linkedCustomer.id}`} style={{ fontSize: 13, color: 'var(--orange-deep)', fontWeight: 600 }}>
                      {linkedCustomer.name} — {linkedCustomer.business}
                    </Link>
                  </div>
                )}
              </Card>

              {/* Connected Application Card */}
              <Card style={{ borderLeft: '3px solid var(--orange)', background: 'var(--orange-tint)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--orange-deep)', textTransform: 'uppercase' }}>
                      Auto-Created Statutory Case
                    </div>
                    <h4 style={{ fontSize: 15, fontWeight: 700, marginTop: 2, color: 'var(--text-primary)' }}>
                      Application Reference: {linkedApp.ref}
                    </h4>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                      Service: {linkedApp.service} · Collection: Document-First via WhatsApp · Assigned to {emp.name}
                    </div>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => navigate(`/applications/${linkedApp.id}`)}>
                    Open Workspace →
                  </Button>
                </div>
              </Card>
            </div>
          )}

          {tab === 'qualification answers' && (
            <Card>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>
                WhatsApp Conversational Qualification Results
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { q: 'Active Aadhaar card linked with mobile for OTP?', a: 'Yes, verified by applicant', status: 'Passed' },
                  { q: 'Active PAN card in applicant / business name?', a: 'Yes, PAN ready', status: 'Passed' },
                  { q: 'Primary enterprise activity sector?', a: 'Services / IT & Consulting', status: 'Passed' },
                  { q: 'Enterprise legal constitution?', a: 'Limited Liability Partnership (LLP)', status: 'Passed' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 12,
                      background: 'var(--surface-1)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{item.q}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        Customer Answer: <strong>{item.a}</strong>
                      </div>
                    </div>
                    <Badge variant="success" size="sm">
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === 'crm creation history' && (
            <Card pad={false}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: 14, fontWeight: 600 }}>CRM Pipeline Auto-Creation History</h3>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Chronological record of automated entity linking</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {[
                  { stage: '1. Customer Matching Check', detail: 'Checked phone +91 98111 22334. Matched existing customer profile (c3) without duplication.', time: '2026-10-28 11:00' },
                  { stage: '2. Lead Auto-Creation', detail: 'Spawned lead L-001 tagged with WhatsApp source and MSME/Udyam service.', time: '2026-10-28 11:01' },
                  { stage: '3. Application Creation', detail: 'Generated statutory reference TX-2026-0155. Linked customer, lead and conversation.', time: '2026-10-28 11:01' },
                  { stage: '4. Employee Assignment', detail: 'Assigned to Priya Sharma based on lowest active MSME caseload rule.', time: '2026-10-28 11:02' },
                  { stage: '5. Dual-Intake Link Dispatched', detail: 'Dispatched requirement form token + prompt to drop PDF documents on WhatsApp.', time: '2026-10-28 11:02' },
                ].map((h, i) => (
                  <div key={i} style={{ padding: '12px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--success)', marginTop: 2, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{h.stage}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{h.detail}</div>
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{h.time}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === 'activity' && (
            <Card pad={false}>
              {[
                { actor: emp.name, action: 'Follow-up scheduled', time: '2026-10-28 13:00' },
                { actor: 'System', action: 'Lead created from WhatsApp', time: '2026-10-28 11:00' },
              ].map((ev, i) => (
                <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <div><span style={{ fontWeight: 500 }}>{ev.actor}</span> · {ev.action}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ev.time}</div>
                </div>
              ))}
            </Card>
          )}

          {tab === 'notes' && (
            <Card pad>
              <textarea className="textarea" placeholder="Add an internal note…" style={{ minHeight: 120 }} />
              <Button variant="primary" size="sm" style={{ marginTop: 8 }}>Save Note</Button>
            </Card>
          )}
        </div>

        {/* Right Context Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Assigned Operations Officer</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Avatar initials={emp.initials} size={36} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{emp.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{emp.role}</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
              Next follow-up: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{lead.nextFollowUp ? lead.nextFollowUp.slice(0, 10) : 'Not scheduled'}</span>
            </div>
            <Badge variant="info" size="sm">Status: {lead.status}</Badge>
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
