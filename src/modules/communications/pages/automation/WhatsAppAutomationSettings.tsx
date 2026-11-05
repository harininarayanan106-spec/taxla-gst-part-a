import { useState } from 'react';
import {
  MessageSquare, CheckCircle2,
  Save, HelpCircle, UserPlus,
  UserCheck, Send, FileText, Bell, History, Plug
} from 'lucide-react';
import { PageHeader, Card, Button, Badge } from '@/components';
import { ServiceMenuConfig } from './ServiceMenuConfig';
import { QualificationBuilder } from './QualificationBuilder';
import { CrmAutoCreationRules } from './CrmAutoCreationRules';
import { EmployeeAssignmentRules } from './EmployeeAssignmentRules';
import { WhatsAppAutomationHistory } from './WhatsAppAutomationHistory';

export function WhatsAppAutomationSettings() {
  const [activeSection, setActiveSection] = useState<string>('welcome');
  const [saveSuccessBanner, setSaveSuccessBanner] = useState<boolean>(false);
  const [integrationModalOpen, setIntegrationModalOpen] = useState<boolean>(false);

  const sections = [
    { key: 'welcome', label: 'Welcome Message & Service Menu', icon: MessageSquare },
    { key: 'qualification', label: 'Qualification Questions Builder', icon: HelpCircle },
    { key: 'crm_creation', label: 'CRM Auto-Creation Rules', icon: UserPlus },
    { key: 'employee_assignment', label: 'Employee Auto-Assignment', icon: UserCheck },
    { key: 'form_delivery', label: 'Requirement Form Delivery', icon: Send },
    { key: 'document_intake', label: 'Document Intake & OCR Pipeline', icon: FileText },
    { key: 'missing_info', label: 'Missing Information Requests', icon: HelpCircle },
    { key: 'notifications', label: 'Customer Notifications', icon: Bell },
    { key: 'history', label: 'Automation History & Audit', icon: History },
  ];

  const handleSave = () => {
    setSaveSuccessBanner(true);
    setTimeout(() => setSaveSuccessBanner(false), 3000);
  };

  return (
    <div>
      {/* Page Header with WhatsApp Connection Status */}
      <PageHeader
        breadcrumbs={[{ label: 'Sales & CRM', to: '/inbox' }, { label: 'WhatsApp Automation' }]}
        title="WhatsApp Automation"
        subtitle="End-to-end statutory customer engagement: greeting, qualification, CRM auto-creation, and document intelligence intake."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Connection Status Pill */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                background: 'var(--success-bg)',
                border: '1px solid var(--success-border)',
                borderRadius: 'var(--radius-lg)',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'var(--success)',
                  display: 'inline-block',
                }}
              />
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>
                Twilio WhatsApp Cloud API · Online
              </span>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={<Plug size={14} />}
              onClick={() => setIntegrationModalOpen(true)}
            >
              Configure Integration
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Save size={14} />}
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>
        }
      />

      {/* Save Feedback Banner */}
      {saveSuccessBanner && (
        <div
          style={{
            padding: '10px 16px',
            background: 'var(--success-bg)',
            border: '1px solid var(--success-border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--success)',
            fontSize: 13,
            fontWeight: 500,
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <CheckCircle2 size={16} /> All WhatsApp automation settings, qualification sequences, and CRM creation rules saved successfully.
        </div>
      )}

      {/* Overview Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        <Card style={{ borderLeft: '3px solid var(--success)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Enabled Automation Flows</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
            4 <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>/ 4 configured</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--success)', marginTop: 4 }}>
            Udyam, GST Lead capture, Cheque OCR active
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--info)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Active WhatsApp Conversations</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--info)', marginTop: 4 }}>
            18 <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>today</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
            6 currently in qualification state
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--warning)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pending Dispatches</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--warning)', marginTop: 4 }}>
            3 <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>queued</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
            Requirement form links awaiting rate slot
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--error)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Automation Incidents</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--error)', marginTop: 4 }}>
            1 <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>unresolved</span>
          </div>
          <div style={{ fontSize: 11, color: 'var(--error)', marginTop: 4 }}>
            1 blurry document unreadable (Vikram Singh)
          </div>
        </Card>
      </div>

      {/* Main Configuration Layout: Vertical Navigation on Left, Content on Right */}
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 20 }}>
        {/* Vertical Navigation */}
        <Card pad={false}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Configuration Areas
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {sections.map(sec => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.key;
              return (
                <button
                  key={sec.key}
                  onClick={() => setActiveSection(sec.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 16px',
                    border: 'none',
                    background: isActive ? 'var(--orange-tint)' : 'transparent',
                    borderLeft: isActive ? '3px solid var(--orange)' : '3px solid transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    color: isActive ? 'var(--orange-deep)' : 'var(--text-primary)',
                    fontWeight: isActive ? 600 : 400,
                    fontSize: 13,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={16} style={{ color: isActive ? 'var(--orange)' : 'var(--text-muted)', flexShrink: 0 }} />
                  <span style={{ lineHeight: 1.3 }}>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Configuration Area Content */}
        <div>
          {activeSection === 'welcome' && <ServiceMenuConfig />}
          {activeSection === 'qualification' && <QualificationBuilder />}
          {activeSection === 'crm_creation' && <CrmAutoCreationRules />}
          {activeSection === 'employee_assignment' && <EmployeeAssignmentRules />}

          {/* Form Delivery Section */}
          {activeSection === 'form_delivery' && (
            <Card>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Requirement Form Delivery Policy</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Configures when and how TAXLA sends the personalized requirement form link and prompts document-first WhatsApp intake.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ padding: 14, background: 'var(--surface-1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Dual Collection Message Option</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    Every sent requirement link explicitly explains to the customer:
                    <br />
                    <em>“You can complete the requirement form using the link, or simply send your required documents directly here on WhatsApp. We will extract the available information and prepare your application for review.”</em>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <input type="checkbox" defaultChecked id="auto-deliv" />
                  <label htmlFor="auto-deliv" style={{ fontSize: 13, cursor: 'pointer' }}>
                    Auto-send immediately upon application creation without manual employee intervention
                  </label>
                </div>
              </div>
            </Card>
          )}

          {/* Document Intake & OCR Pipeline Section */}
          {activeSection === 'document_intake' && (
            <Card>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Document Intake & OCR Pipeline</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Manages how files sent via WhatsApp are classified, processed through OCR, and mapped to the Requirement Form.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div style={{ padding: 14, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Supported Incoming Formats</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    PDF, JPEG, PNG, TIFF, HEIC (Auto-converted to 300 DPI grayscale PDF for statutory OCR).
                  </div>
                </div>
                <div style={{ padding: 14, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Extraction Confidence Threshold</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    Fields below <strong>85% confidence</strong> are flagged as <code>Needs Review</code> for employee verification.
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Missing Information Section */}
          {activeSection === 'missing_info' && (
            <Card>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Missing Information Automation</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Configures templates and triggers for requesting missing documents or clarifications from customers via WhatsApp.
              </p>
              <div style={{ padding: 14, background: 'var(--surface-1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Targeted Selective Requests</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  TAXLA never asks a customer for information or documents already confirmed or successfully extracted.
                </div>
              </div>
            </Card>
          )}

          {/* Notifications Section */}
          {activeSection === 'notifications' && (
            <Card>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Statutory Milestone Notifications</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Automated status updates dispatched via WhatsApp at statutory checkpoints.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {['Documents Received Confirmation', 'Verification & Review In Progress', 'Govt Portal Submission Acknowledged', 'Udyam Certificate Issued'].map((label, idx) => (
                  <div key={idx} style={{ padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13 }}>{label}</span>
                    <Badge variant="success" size="sm">Enabled</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* History Section */}
          {activeSection === 'history' && <WhatsAppAutomationHistory />}
        </div>
      </div>

      {/* Integration Modal */}
      {integrationModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-xl)', width: 520, padding: 24, boxShadow: 'var(--shadow-lg)' }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>WhatsApp Business Cloud API Configuration</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              AINCURU enterprise tenant gateway settings for statutory communications.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500 }}>WhatsApp Business Account (WABA) ID</label>
                <input className="input" value="waba_aincuru_statutory_991" readOnly style={{ fontFamily: 'var(--mono)', fontSize: 12 }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500 }}>Sender Phone Number</label>
                <input className="input" value="+91 80 4000 8900 (AINCURU Official)" readOnly />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500 }}>Webhook Endpoint</label>
                <input className="input" value="https://api.aincuru.in/webhooks/whatsapp/v2" readOnly style={{ fontFamily: 'var(--mono)', fontSize: 12 }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
              <Button variant="secondary" onClick={() => setIntegrationModalOpen(false)}>Close</Button>
              <Button variant="primary" onClick={() => setIntegrationModalOpen(false)}>Save Integration Credentials</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
