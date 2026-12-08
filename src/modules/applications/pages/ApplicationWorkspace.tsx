
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText, CheckCircle2, AlertCircle, Clock, Wallet,
  FileCheck, Workflow, User, ArrowRight, Smartphone,
  Sparkles, AlertTriangle, Send
} from 'lucide-react';
import { Card, Badge, Avatar, Button, ProgressBar, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ENABLE_WHATSAPP, ENABLE_PROCESSING_QUEUE } from '../../../config/features';
import {
  getApplication, getCustomer, getEmployee, getLead, stageLabels,
  getDocumentsByApp, getValidationChecks, getActivityByApp, getSnapshotsByApp,
  payments, workflowRuns,
} from '../../../data/mockData';
import { RecordFallback } from '../../../components/feedback/RecordFallback';
import { useDatabaseSync } from '../../../hooks/useDatabaseSync';

export function ApplicationWorkspace() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');

  // Re-render when data loads, so a full page reload doesn't show "not found" too early.
  const { sync, retry } = useDatabaseSync();
  // Application IDs are backend UUIDs; use the route param as-is.
  const app = applicationId ? getApplication(applicationId) : undefined;

  if (!app) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: 'Workspace' }]}
          title="Application Workspace"
        />
        <RecordFallback
          loaded={sync !== null}
          error={sync?.applicationsError}
          noun="application"
          onRetry={retry}
          notFound={
            <EmptyState
              icon={<FileText size={48} />}
              title="Application Not Found"
              description="The requested statutory application could not be found or has not been created yet."
              action={<Button variant="primary" onClick={() => navigate('/applications')}>Back to Applications</Button>}
            />
          }
        />
      </div>
    );
  }

  const customer = getCustomer(app.customerId);

  // Use fallback details when the assigned employee is not found.
  const emp = getEmployee(app.assignedTo) ?? {
    name: 'Unassigned',
    initials: 'U',
    role: 'Not assigned',
  };

  const lead = app.leadId ? getLead(app.leadId) : null;
  const docs = getDocumentsByApp(app.id);
  const validations = getValidationChecks(app.id);
  const activity = getActivityByApp(app.id);
  const appPayments = payments.filter(p => p.appId === app.id);
  const appRuns = workflowRuns.filter(w => w.appId === app.id);

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'autofill', label: 'Auto-Fill Review' },
    { key: 'missing_info', label: 'Missing Info & Requests' },
    { key: 'requirements', label: 'Requirements' },
    { key: 'documents', label: 'Documents & OCR' },
    { key: 'validation', label: 'Validation' },
    { key: 'payments', label: 'Payments' },
    { key: 'review', label: 'Review & Approval' },
    { key: 'workflow', label: 'Workflow Runs' },
    { key: 'activity', label: 'Activity & Audit' },
  ];

  // Lifecycle stages
  const lifecycleStages = [
    { label: 'Intake / WhatsApp', done: true },
    { label: 'Requirements Auto-Fill', done: app.requirementsProgress >= 80 },
    { label: 'Documents OCR', done: app.documentsComplete },
    { label: 'Validation', done: app.validationPassed },
    { label: 'Payment', done: app.paymentStatus === 'paid' },
    { label: 'Review & Snapshot', done: ['approved', 'automation_running', 'outcome_verification', 'completed'].includes(app.stage) },
    { label: 'Statutory Portal Filing', done: ['automation_running', 'outcome_verification', 'completed'].includes(app.stage) },
    { label: 'Outcome Issued', done: app.stage === 'completed' },
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: app.ref },
        ]}
        title={app.ref}
        subtitle={`${customer.name} · ${customer.business}`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            {ENABLE_WHATSAPP && (
              <Button
                variant="secondary"
                size="sm"
                icon={<Smartphone size={14} />}
                onClick={() => navigate('/inbox')}
              >
                Open WhatsApp Chat
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              icon={<ArrowRight size={16} />}
              onClick={() => navigate(`/applications/${app.id}/requirements`)}
            >
              {actionForStage(app.stage)}
            </Button>
          </div>
        }
      />

      {/* Header info bar */}
      <Card pad className="" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', alignItems: 'center' }}>
          <InfoItem label="Service" value={app.service} />
          <InfoItem label="Stage" value={stageLabels[app.stage]} />
          <InfoItem label="Assigned Officer" value={emp.name} />
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.3 }}>
              Collection Method
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <Badge variant="orange" size="sm">
                {app.collectionMethod === 'document_first' ? 'Document-First (WhatsApp)' : 'Form-First Portal'}
              </Badge>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.3 }}>
              Connected Records
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 2 }}>
              <Link to={`/customers/${customer.id}`} style={{ fontSize: 12, color: 'var(--orange-deep)', fontWeight: 600 }}>
                {customer.name}
              </Link>
              {lead && (
                <>
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>·</span>
                  <Link to={`/leads/${lead.id}`} style={{ fontSize: 12, color: 'var(--orange-deep)', fontWeight: 600 }}>
                    {lead.id}
                  </Link>
                </>
              )}
            </div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <Badge variant={app.priority === 'high' ? 'error' : app.priority === 'medium' ? 'warning' : 'neutral'}>
              {app.priority} priority
            </Badge>
            <Badge variant={app.paymentStatus === 'paid' ? 'success' : 'warning'}>
              {app.paymentStatus.replace('_', ' ')}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Lifecycle progress */}
      <Card pad className="" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {lifecycleStages.map((s, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: s.done ? 'var(--success)' : 'var(--surface-3)',
                    color: s.done ? 'var(--white)' : 'var(--text-muted)',
                  }}
                >
                  {s.done ? <CheckCircle2 size={16} /> : <Clock size={14} />}
                </div>
                <span style={{ fontSize: 11, color: s.done ? 'var(--text-primary)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                  {s.label}
                </span>
              </div>
              {i < lifecycleStages.length - 1 && (
                <div style={{ height: 2, flex: 1, background: s.done ? 'var(--success)' : 'var(--border)' }} />
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 20 }}>
        {tabs.map(t => (
          <button
            key={t.key}
            className={`tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <OverviewTab
          app={app}
          emp={emp}
          customer={customer}
          lead={lead}
          docs={docs}
          validations={validations}
          activity={activity}
          navigate={navigate}
        />
      )}
      {tab === 'autofill' && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Requirement Form Auto-Fill Review</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                Canonical statutory fields pre-filled from WhatsApp document intelligence.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/applications/${app.id}/auto-fill-review`)}
            >
              Open Full-Screen Auto-Fill Review Workspace →
            </Button>
          </div>
          <div style={{ padding: 14, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Fields Populated</div>
              <strong style={{ fontSize: 16, color: 'var(--info)' }}>15 / 17</strong>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Needs Review</div>
              <strong style={{ fontSize: 16, color: 'var(--warning)' }}>2 fields</strong>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Conflicting Evidence</div>
              <strong style={{ fontSize: 16, color: 'var(--error)' }}>1 field (Bank Account)</strong>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Missing Details</div>
              <strong style={{ fontSize: 16, color: 'var(--neutral)' }}>2 fields</strong>
            </div>
          </div>
        </Card>
      )}
      {tab === 'missing_info' && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Missing Information & Targeted Requests</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                Identifies missing statutory items and generates WhatsApp request bubbles.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/applications/${app.id}/missing-info`)}
            >
              Open Missing Info Workspace →
            </Button>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Plant & machinery investment and turnover declarations remain outstanding for this application.
          </div>
        </Card>
      )}
      {tab === 'requirements' && <RequirementsTab app={app} navigate={navigate} />}
      {tab === 'documents' && <DocumentsTab docs={docs} navigate={navigate} />}
      {tab === 'validation' && <ValidationTab validations={validations} />}
      {tab === 'payments' && <PaymentsTab payments={appPayments} />}
      {tab === 'review' && <ReviewTab app={app} snapshots={getSnapshotsByApp(app.id)} />}
      {tab === 'workflow' && <WorkflowTab runs={appRuns} />}
      {tab === 'activity' && <ActivityTab activity={activity} />}
    </div>
  );
}

function actionForStage(stage: string): string {
  const map: Record<string, string> = {
    draft: 'Start Requirements',
    requirements_pending: 'Open Auto-Fill Review',
    documents_pending: 'Review Received Documents',
    validation_required: 'Run Validation Checks',
    awaiting_customer: 'View Pending Request',
    payment_pending: 'Send Payment Link',
    awaiting_review: 'Start Employee Review',
    approved: 'Start Automated Portal Filing',
    automation_running: 'Monitor Workflow Run',
    awaiting_human: 'Open CAPTCHA Checkpoint',
    outcome_verification: 'Verify Statutory Outcome',
    completed: 'View Issued Certificate',
    failed: 'Investigate Failure Incident',
    cancelled: 'Reopen',
  };
  return map[stage] ?? 'Open';
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, fontWeight: 500 }}>{value}</div>
    </div>
  );
}

function OverviewTab({ app, emp, customer, docs, validations, navigate }: any) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Document-First Intelligence Summary Banner */}
        <Card style={{ background: 'var(--white)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} style={{ color: 'var(--orange-deep)' }} />
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>WhatsApp-to-Document Intelligence Summary</h3>
            </div>
            <Badge variant="orange" size="sm">
              Document-First Intake
            </Badge>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 14 }}>
            <Metric label="Inbound Channel" value="WhatsApp">
              <span style={{ fontSize: 11, color: 'var(--success)' }}>+91 90040 55219</span>
            </Metric>
            <Metric label="OCR Classification" value="4 / 4 Processed">
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Aadhaar, PAN, Cheque, Bill</span>
            </Metric>
            <Metric label="Extracted Fields" value="14 Pre-filled">
              <span style={{ fontSize: 11, color: 'var(--info)' }}>82% of schema</span>
            </Metric>
            <Metric label="Review Discrepancies" value="1 Conflict">
              <span style={{ fontSize: 11, color: 'var(--error)' }}>Bank account check</span>
            </Metric>
          </div>

          <div style={{ display: 'flex', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/applications/${app.id}/auto-fill-review`)}
            >
              Open Auto-Fill Review Table →
            </Button>
            {ENABLE_PROCESSING_QUEUE && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/documents/queue')}
              >
                Document Queue
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/applications/${app.id}/missing-info`)}
            >
              Missing Info Workspace
            </Button>
          </div>
        </Card>

        {/* Standard App Summary Metrics */}
        <Card>
          <h3 style={{ fontSize: 14, marginBottom: 12 }}>Application Readiness</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Metric label="Requirements Completeness" value={`${app.requirementsProgress}%`}>
              <ProgressBar value={app.requirementsProgress} />
            </Metric>
            <Metric
              label="Document Completeness"
              value={app.documentsComplete ? 'Complete' : 'Incomplete'}
            >
              {app.documentsComplete ? (
                <Badge variant="success" size="sm">All 4 Uploaded</Badge>
              ) : (
                <Badge variant="warning" size="sm">{docs.filter((d: any) => d.status === 'requested').length} missing</Badge>
              )}
            </Metric>
            <Metric
              label="Validation Status"
              value={app.validationPassed ? 'Passed' : 'Issues Found'}
            >
              {app.validationPassed ? (
                <Badge variant="success" size="sm">Passed</Badge>
              ) : (
                <Badge variant="warning" size="sm">{validations.filter((v: any) => v.result === 'failed').length} failed</Badge>
              )}
            </Metric>
            <Metric label="Payment Status" value={app.paymentStatus}>
              {app.paymentStatus === 'paid' ? (
                <Badge variant="success" size="sm">Paid</Badge>
              ) : (
                <Badge variant="warning" size="sm">Pending</Badge>
              )}
            </Metric>
          </div>
        </Card>

        {/* Activity Feed with WhatsApp & OCR events */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Integrated Activity & Audit Trail</h3>
            {ENABLE_WHATSAPP && (
              <Link to="/inbox" style={{ fontSize: 12, color: 'var(--orange-deep)' }}>
                Open Chat Stream →
              </Link>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {[
              {
                actor: 'System Engine',
                action: 'Application Initiated',
                detail: `Application ${app.ref} initialized for ${customer ? customer.name : 'Applicant'}.`,
                time: app.created || 'Recent',
                icon: <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />,
              },
              {
                actor: 'Document Pipeline',
                action: 'Intake Channel Ready',
                detail: 'Requirement submission and document extraction ready for processing.',
                time: 'Recent',
                icon: <Sparkles size={14} style={{ color: 'var(--orange-deep)' }} />,
              },
            ].map((ev, i) => (
              <div
                key={i}
                style={{
                  padding: '10px 0',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ marginTop: 2 }}>{ev.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {ev.actor} · <span style={{ fontWeight: 500 }}>{ev.action}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{ev.detail}</div>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ev.time}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Right Column: Actions, Assignee, Blockers */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Card style={{ border: '1px solid var(--orange-border)', background: 'var(--orange-tint)' }}>
          <div style={{ fontSize: 11, color: 'var(--orange-deep)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 6 }}>
            Next Required Statutory Action
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{actionForStage(app.stage)}</div>
          <Button
            variant="primary"
            block
            onClick={() => navigate(`/applications/${app.id}/auto-fill-review`)}
          >
            Open Auto-Fill Review →
          </Button>
        </Card>

        <Card>
          <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Assigned Operations Officer</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar initials={emp.initials} size={36} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{emp.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{emp.role} · MSME Specialist</div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Statutory Blockers</h3>
          <div style={{ display: 'flex', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <AlertCircle size={14} style={{ color: 'var(--error)', flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12 }}>
              Bank Account No. has conflicting values across documents.
              <Link to={`/applications/${app.id}/auto-fill-review`} style={{ color: 'var(--orange-deep)', display: 'block', marginTop: 2 }}>
                Resolve in Auto-Fill Review →
              </Link>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
            <AlertTriangle size={14} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12 }}>
              Plant & Machinery investment awaiting customer confirmation.
              <Link to={`/applications/${app.id}/missing-info`} style={{ color: 'var(--orange-deep)', display: 'block', marginTop: 2 }}>
                Request via WhatsApp →
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Metric({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{value}</div>
      {children}
    </div>
  );
}

function RequirementsTab({ app, navigate }: any) {
  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>MSME / Udyam Requirements Form</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            Complete or review the service-specific requirement form step by step.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={() => navigate(`/applications/${app.id}/auto-fill-review`)}>
            Auto-Fill Review Table
          </Button>
          <Button variant="primary" onClick={() => navigate(`/applications/${app.id}/requirements`)}>
            Open Requirements Wizard →
          </Button>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <ProgressBar value={app.requirementsProgress} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--mono)' }}>{app.requirementsProgress}%</span>
      </div>
    </Card>
  );
}

function DocumentsTab({ docs, navigate }: any) {
  const statusMap: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
    requested: 'neutral',
    uploaded: 'info',
    processing: 'warning',
    extracted: 'success',
    needs_review: 'warning',
    accepted: 'success',
    rejected: 'error',
    replacement_required: 'error',
  };
  return (
    <Card pad={false}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Document Checklist & OCR Intelligence</h3>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Evidence repository with extraction status</span>
        </div>
        {ENABLE_PROCESSING_QUEUE && (
          <Button variant="secondary" size="sm" onClick={() => navigate('/documents/queue')}>
            Open Document Queue →
          </Button>
        )}
      </div>
      {docs.map((d: any) => (
        <div
          key={d.id}
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <FileText size={20} style={{ color: 'var(--orange-deep)' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{d.category}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {d.name || 'Not yet uploaded'}
              {d.type && ` · ${d.type}`}
            </div>
          </div>
          <Badge variant={statusMap[d.status]} size="sm">
            {d.status.replace(/_/g, ' ')}
          </Badge>
          {d.name && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/documents/intelligence/qd-2')}
            >
              Review Extraction →
            </Button>
          )}
        </div>
      ))}
    </Card>
  );
}

function ValidationTab({ validations }: any) {
  const resultMap: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
    passed: 'success',
    warning: 'warning',
    failed: 'error',
    not_run: 'neutral',
  };
  const summary = {
    passed: validations.filter((v: any) => v.result === 'passed').length,
    warning: validations.filter((v: any) => v.result === 'warning').length,
    failed: validations.filter((v: any) => v.result === 'failed').length,
    not_run: validations.filter((v: any) => v.result === 'not_run').length,
  };
  return (
    <div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Passed</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--success)' }}>{summary.passed}</div>
        </Card>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Warnings</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--warning)' }}>{summary.warning}</div>
        </Card>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Blocking Errors</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--error)' }}>{summary.failed}</div>
        </Card>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Not Run</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--neutral)' }}>{summary.not_run}</div>
        </Card>
      </div>
      <Card pad={false}>
        {validations.map((v: any) => (
          <div key={v.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{v.name}</div>
              <Badge variant={resultMap[v.result]} size="sm">
                {v.result.replace(/_/g, ' ')}
              </Badge>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{v.description}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              {v.category}
              {v.relatedField && ` · ${v.relatedField}`}
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

function PaymentsTab({ payments }: any) {
  if (payments.length === 0)
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
          <Wallet size={32} style={{ marginBottom: 8 }} />
          <p style={{ fontSize: 13 }}>No payment records linked to this application.</p>
        </div>
      </Card>
    );
  return (
    <Card pad={false}>
      <table className="table">
        <thead>
          <tr>
            <th>Reference</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p: any) => (
            <tr key={p.id}>
              <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{p.ref}</td>
              <td className="tabular">₹{p.amount.toLocaleString()}</td>
              <td>{p.method}</td>
              <td>
                <Badge variant={p.status === 'paid' ? 'success' : 'warning'} size="sm">
                  {p.status}
                </Badge>
              </td>
              <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.date.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function ReviewTab({ app, snapshots }: any) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Review Checklist</h3>
        {[
          { label: 'All required fields completed', done: app.requirementsProgress === 100 },
          { label: 'All documents accepted & classified', done: app.documentsComplete },
          { label: 'Validation passed (no blocking errors)', done: app.validationPassed },
          { label: 'Payment verified', done: app.paymentStatus === 'paid' },
          { label: 'Customer confirmation received', done: true },
        ].map((item, i) => (
          <div key={i} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <CheckCircle2 size={18} style={{ color: item.done ? 'var(--success)' : 'var(--text-muted)' }} />
            <span style={{ fontSize: 13 }}>{item.label}</span>
            <div style={{ marginLeft: 'auto' }}>
              {item.done ? <Badge variant="success" size="sm">Done</Badge> : <Badge variant="warning" size="sm">Pending</Badge>}
            </div>
          </div>
        ))}
      </Card>
      <Card>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Approval Decision</h3>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
          Approve application data to generate an immutable statutory snapshot before government portal submission.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Button variant="primary" block disabled={!app.validationPassed}>
            Approve Application Data
          </Button>
          <Button variant="secondary" block>Request Changes</Button>
        </div>
        {snapshots.length > 0 && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Approved Snapshots</div>
            {snapshots.map((s: any) => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
                <FileCheck size={14} style={{ color: 'var(--success)' }} />
                <span style={{ fontSize: 12, fontFamily: 'var(--mono)' }}>{s.version}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.approvedAt.slice(0, 10)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function WorkflowTab({ runs }: any) {
  return (
    <Card pad={false}>
      <table className="table">
        <thead>
          <tr>
            <th>Run Ref</th>
            <th>Service</th>
            <th>Current Step</th>
            <th>Status</th>
            <th>Started</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r: any) => (
            <tr key={r.id}>
              <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{r.ref}</td>
              <td>{r.service}</td>
              <td style={{ fontSize: 13 }}>{r.step}</td>
              <td>
                <Badge variant={r.status === 'running' ? 'info' : r.status === 'completed' ? 'success' : 'error'} size="sm">
                  {r.status}
                </Badge>
              </td>
              <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.started.slice(0, 16)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function ActivityTab({ activity }: any) {
  return (
    <Card pad={false}>
      {activity.map((ev: any) => (
        <div key={ev.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12 }}>
          <div style={{ marginTop: 2 }}>
            {ev.actorType === 'system' ? <Workflow size={16} style={{ color: 'var(--info)' }} /> : <User size={16} style={{ color: 'var(--neutral)' }} />}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{ev.actor} · {ev.action}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ev.detail}</div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ev.time.slice(0, 16)}</div>
        </div>
      ))}
    </Card>
  );
}
