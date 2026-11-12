import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search, Send, Paperclip, FileText, CheckCircle2, AlertTriangle, Sparkles
} from 'lucide-react';
import { Card, Badge, Avatar, Button } from '@/components';
import {
  conversations, messages as initialMessages, getLead, getApplication, employees,
  type Message, type Conversation
} from '@/data/mockData';
import { RequestInformationDrawer, type MissingIssue } from '@/components/common/RequestInformationDrawer';
import { TaxlaBotAvatar } from '@/components/common/BrandLogo';
import { ENABLE_PROCESSING_QUEUE } from '@/config/features';

export function InboxPage() {
  const navigate = useNavigate();
  const [convList] = useState<Conversation[]>(conversations);
  const [selected, setSelected] = useState<number | null>(conversations[0]?.id ?? null);
  const [messagesList, setMessagesList] = useState<Message[]>(initialMessages);
  const [composerText, setComposerText] = useState('');
  const [missingDrawerOpen, setMissingDrawerOpen] = useState(false);

  const conv = convList.find(c => c.id === selected);
  const convMessages = messagesList.filter(m => m.conversationId === selected);
  const lead = conv?.leadId ? getLead(conv.leadId) : null;
  const application = conv?.applicationId ? getApplication(conv.applicationId) : null;

  const handleSendMessage = () => {
    if (!composerText.trim() || !selected) return;
    const newMsg: Message = {
      id: Date.now() * 10 + messagesList.length,
      conversationId: selected,
      direction: 'out',
      senderType: 'employee',
      senderName: employees[0]?.name || 'Operations Officer',
      text: composerText,
      time: 'Just now',
      status: 'delivered',
    };
    setMessagesList(prev => [...prev, newMsg]);
    setComposerText('');
  };

  const handleSimulateDocumentDrop = () => {
    if (!selected) return;
    const docMsg: Message = {
      id: Date.now() * 10 + messagesList.length,
      conversationId: selected,
      direction: 'in',
      senderType: 'customer',
      text: 'Sharing our electricity bill for the Hinjewadi factory.',
      time: 'Just now',
      attachment: {
        name: 'Electricity_Bill_Factory.pdf',
        type: 'PDF',
        size: '3.4 MB',
        category: 'Address Proof',
        status: 'extracted',
      },
    };
    setMessagesList(prev => [...prev, docMsg]);
  };

  const mockIssues: MissingIssue[] = [
    {
      id: 1,
      type: 'field',
      title: 'Plant & Machinery Investment',
      reason: 'Mandatory statutory declaration for MSME classification',
      status: 'Missing',
      selected: true,
    },
    {
      id: 2,
      type: 'field',
      title: 'Turnover (Previous FY)',
      reason: 'Mandatory statutory declaration for MSME classification',
      status: 'Missing',
      selected: true,
    },
  ];

  return (
    <div style={{ height: 'calc(100vh - 64px - 56px)', display: 'grid', gridTemplateColumns: '290px 1fr 320px', background: 'var(--white)' }}>
      {/* 1. Left Column: Conversation List */}
      <div style={{ borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'var(--white)' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>WhatsApp Inbox</h2>
            <Link to="/whatsapp-automation" style={{ fontSize: 11, color: 'var(--orange-deep)', fontWeight: 600 }}>
              Automation Rules →
            </Link>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
            <input className="input" style={{ paddingLeft: 30, height: 32, fontSize: 12 }} placeholder="Search conversations…" />
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {convList.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No WhatsApp conversations found.
            </div>
          ) : (
            convList.map(c => {
            const isSelected = selected === c.id;
            return (
              <div
                key={c.id}
                onClick={() => setSelected(c.id)}
                style={{
                  padding: '12px 14px',
                  borderBottom: '1px solid var(--border)',
                  cursor: 'pointer',
                  background: isSelected ? 'var(--orange-tint)' : 'transparent',
                  borderLeft: isSelected ? '3px solid var(--orange)' : '3px solid transparent',
                  transition: 'background 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', gap: 10 }}>
                  <Avatar initials={c.name.split(' ').map(n => n[0]).join('').slice(0, 2)} size={38} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: isSelected ? 600 : 500 }} className="truncate">
                        {c.name}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.time}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }} className="truncate">
                      {c.preview}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                      {c.collectionMethod ? (
                        <span style={{ fontSize: 10, padding: '1px 6px', background: '#FDF1E3', color: 'var(--orange-deep)', borderRadius: 4, fontWeight: 600 }}>
                          {c.collectionMethod}
                        </span>
                      ) : (
                        <Badge variant="neutral" size="sm">{c.status}</Badge>
                      )}

                      {c.unread && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--orange)' }} />}
                    </div>
                  </div>
                </div>
              </div>
            );
          }))}
        </div>
      </div>

      {/* 2. Center Column: Enhanced Conversation Stream */}
      <div style={{ display: 'flex', flexDirection: 'column', background: 'var(--surface-1)' }}>
        {conv ? (
          <>
            {/* Conversation Header with Linked Records */}
            <div style={{ padding: '10px 18px', borderBottom: '1px solid var(--border)', background: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar initials={conv.name.split(' ').map(n => n[0]).join('').slice(0, 2)} size={36} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {conv.name}
                    {conv.phone && <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)' }}>{conv.phone}</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                    {lead && (
                      <span>
                        Lead: <Link to={`/leads/${lead.id}`} style={{ color: 'var(--orange-deep)', fontWeight: 600 }}>{lead.id}</Link>
                      </span>
                    )}
                    {application && (
                      <span>
                        · App: <Link to={`/applications/${application.id}`} style={{ color: 'var(--orange-deep)', fontWeight: 600, fontFamily: 'var(--mono)' }}>{application.ref}</Link>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSimulateDocumentDrop}
                  title="Simulate customer sending PDF document on WhatsApp"
                >
                  + Simulate File
                </Button>
                {application && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(`/applications/${application.id}`)}
                  >
                    Open Application →
                  </Button>
                )}
              </div>
            </div>

            {/* Messages Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {convMessages.map(m => {
                const isOutbound = m.direction === 'out';
                const isBot = m.senderType === 'bot';
                const isSystem = m.direction === 'system' || m.senderType === 'system';
                const isNote = m.senderType === 'note';

                if (isSystem) {
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: 'center', margin: '4px 0' }}>
                      <div style={{ maxWidth: '85%', padding: '6px 12px', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: 11, color: 'var(--text-secondary)', textAlign: 'center' }}>
                        {m.text}
                      </div>
                    </div>
                  );
                }

                if (isNote) {
                  return (
                    <div key={m.id} style={{ display: 'flex', justifyContent: 'center', margin: '6px 0' }}>
                      <div style={{ maxWidth: '90%', padding: '10px 14px', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '8px', fontSize: 12, color: '#92400E' }}>
                        <div style={{ fontWeight: 600, marginBottom: 2 }}>📌 {m.senderName}</div>
                        <div>{m.text}</div>
                        <div style={{ fontSize: 10, color: 'rgba(0,0,0,0.4)', textAlign: 'right', marginTop: 4 }}>{m.time}</div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={m.id} style={{ display: 'flex', justifyContent: isOutbound ? 'flex-end' : 'flex-start' }}>
                    <div
                      style={{
                        maxWidth: 460,
                        padding: '10px 14px',
                        borderRadius: isOutbound ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                        background: isOutbound ? (isBot ? 'var(--white)' : 'var(--orange-tint)') : 'var(--white)',
                        border: isBot ? '1px solid var(--orange-border)' : '1px solid var(--border)',
                        boxShadow: 'var(--shadow-sm)',
                        fontSize: 13,
                        lineHeight: 1.45,
                      }}
                    >
                      {/* Sender label */}
                      {isBot ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: 'var(--orange-deep)', marginBottom: 4 }}>
                          <TaxlaBotAvatar size={18} /> TAXLA Automation Bot
                        </div>
                      ) : m.senderName ? (
                        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 2 }}>
                          {m.senderName}
                        </div>
                      ) : null}

                      {/* Text content */}
                      <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>

                      {/* Interactive Buttons / Choices in WhatsApp Message */}
                      {m.interactiveOptions && m.interactiveOptions.length > 0 && (
                        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {m.interactiveOptions.map((opt, oi) => (
                            <div
                              key={oi}
                              style={{
                                padding: '6px 10px',
                                background: opt.selected ? 'var(--orange-tint)' : 'var(--surface-2)',
                                border: opt.selected ? '1px solid var(--orange)' : '1px solid var(--border)',
                                borderRadius: '6px',
                                fontSize: 11,
                                fontWeight: opt.selected ? 600 : 400,
                                color: opt.selected ? 'var(--orange-deep)' : 'var(--text-primary)',
                              }}
                            >
                              {opt.label}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Link Card if Requirement Form Link */}
                      {m.isFormLink && m.linkUrl && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: 10,
                            background: 'var(--surface-1)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--orange-deep)' }}>
                              Statutory Requirement Form Link
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>taxla.aincuru.in/public/requirements/…</div>
                          </div>
                          <Link
                            to={m.linkUrl}
                            target="_blank"
                            style={{
                              padding: '4px 8px',
                              background: 'var(--orange)',
                              color: 'var(--white)',
                              borderRadius: 4,
                              fontSize: 11,
                              fontWeight: 600,
                            }}
                          >
                            Open Form ↗
                          </Link>
                        </div>
                      )}

                      {/* Document Attachment Card */}
                      {m.attachment && (
                        <div
                          style={{
                            marginTop: 8,
                            padding: 10,
                            background: 'var(--surface-2)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <FileText size={20} style={{ color: 'var(--orange-deep)' }} />
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600 }}>{m.attachment.name}</div>
                              <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                                {m.attachment.category} · {m.attachment.size}
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate(`/documents/intelligence/qd-2`)}
                          >
                            Review Extraction
                          </Button>
                        </div>
                      )}

                      <div style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>
                        {m.time}
                        {m.status === 'delivered' && ' · Delivered'}
                        {m.status === 'read' && ' · Read ✓✓'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Message Input Composer */}
            <div style={{ padding: 12, borderTop: '1px solid var(--border)', background: 'var(--white)', display: 'flex', gap: 8, alignItems: 'center' }}>
              <button
                className="btn btn-ghost btn-icon"
                title="Attach Document"
                onClick={handleSimulateDocumentDrop}
              >
                <Paperclip size={18} />
              </button>
              <input
                className="input"
                style={{ flex: 1 }}
                placeholder="Type reply or internal note…"
                value={composerText}
                onChange={e => setComposerText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleSendMessage();
                }}
              />
              <Button
                variant="primary"
                icon={<Send size={15} />}
                onClick={handleSendMessage}
              >
                Send
              </Button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: 14 }}>
            Select a conversation
          </div>
        )}
      </div>

      {/* 3. Right Column: Customer Context & Automation Activity Panel */}
      <div style={{ borderLeft: '1px solid var(--border)', background: 'var(--white)', padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {conv && (
          <>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                Collection Status & Method
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Method:</span>
                  <Badge variant="orange" size="sm">
                    {conv.collectionMethod || 'Document-First'}
                  </Badge>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Intake Status:</span>
                  <Badge variant="warning" size="sm">
                    {conv.collectionStatus || 'Documents Processing'}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Automation Activity Section */}
            <Card style={{ background: 'var(--surface-1)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={14} style={{ color: 'var(--orange)' }} /> Automation Timeline
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 11 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={13} style={{ color: 'var(--success)' }} />
                  <span>Qualification completed</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={13} style={{ color: 'var(--success)' }} />
                  <span>Lead created / linked successfully</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={13} style={{ color: 'var(--success)' }} />
                  <span>Application: <strong>{application ? application.ref : 'Pending'}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CheckCircle2 size={13} style={{ color: 'var(--success)' }} />
                  <span>Requirement form link dispatched</span>
                </div>
              </div>
              {application && (
                <Button
                  variant="secondary"
                  size="sm"
                  block
                  style={{ marginTop: 12 }}
                  onClick={() => navigate(`/applications/${application.id}`)}
                >
                  Open Application Workspace →
                </Button>
              )}
            </Card>

            {/* Received Document Attachments Card */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                  Inbound Attachments ({conv.attachments?.length || 0})
                </div>
                {ENABLE_PROCESSING_QUEUE && (
                  <Link to="/documents/queue" style={{ fontSize: 11, color: 'var(--orange-deep)', fontWeight: 500 }}>
                    Queue →
                  </Link>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {conv.attachments?.map(att => (
                  <div
                    key={att.id}
                    style={{
                      padding: '8px 10px',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 600 }} className="truncate">
                        {att.name}
                      </span>
                      <Badge
                        variant={
                          att.status === 'extracted'
                            ? 'success'
                            : att.status === 'needs_review'
                            ? 'warning'
                            : 'neutral'
                        }
                        size="sm"
                      >
                        {att.status}
                      </Badge>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)' }}>
                      <span>{att.category}</span>
                      <span>{att.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contextual Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
              <Button
                variant="primary"
                size="sm"
                block
                icon={<AlertTriangle size={14} />}
                onClick={() => setMissingDrawerOpen(true)}
              >
                Request Missing Information
              </Button>
              {ENABLE_PROCESSING_QUEUE && (
                <Button
                  variant="secondary"
                  size="sm"
                  block
                  onClick={() => navigate('/documents/queue')}
                >
                  Open Document Processing Queue
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      {/* Request Information Drawer */}
      {missingDrawerOpen && conv && (
        <RequestInformationDrawer
          appRef={application?.ref || (conv.applicationId ? String(conv.applicationId) : 'TX-NEW')}
          customerName={conv.name}
          customerPhone={conv.phone}
          issues={mockIssues}
          onClose={() => setMissingDrawerOpen(false)}
          onSuccess={(sentMsg) => {
            setMissingDrawerOpen(false);
            const newMsg: Message = {
              id: Date.now() * 10 + messagesList.length,
              conversationId: conv.id,
              direction: 'out',
              senderType: 'employee',
              senderName: employees[0]?.name || 'Operations Officer',
              text: sentMsg,
              time: 'Just now',
              status: 'delivered',
            };
            setMessagesList(prev => [...prev, newMsg]);
          }}
        />
      )}
    </div>
  );
}
