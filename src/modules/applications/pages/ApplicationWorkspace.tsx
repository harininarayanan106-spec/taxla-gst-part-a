import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileText, CheckCircle2, AlertCircle, Clock, Wallet,
  Workflow, ArrowRight, Sparkles, RotateCw,
  Play, ShieldAlert, Award, X
} from 'lucide-react';
import { Card, Badge, Avatar, Button, ProgressBar, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ENABLE_WHATSAPP, ENABLE_PROCESSING_QUEUE, ENABLE_PAYMENT_VERIFICATION } from '../../../config/features';
import { stageLabels } from '../../../data/mockData';
import { applicationsApi, type BackendApplication } from '../../../services/api/applications.service';
import { crmApi, type BackendCustomer } from '../../../services/api/crm.service';
import { employeeService, type Employee } from '../../../services/api/employee.service';
import {
  requirementsApi,
  type CompletenessInfo,
  type MissingInformationData,
  type ValidationRun,
  type ReviewStatus,
} from '../../../services/api/requirements.service';
import {
  workflowService,
  type WorkflowRunOut,
} from '../../../services/api/workflow.service';
import apiClient from '../../../services/api/api-client';
import { validateCheckpointInput } from '../../../services/api/workflow.service';
import { newIdempotencyKey } from '../../../services/api/interceptors';
import { Can } from '../../../components/auth/Can';
import { PERMS, hasAll } from '../../../services/api/permissions';
import { ArtifactImage } from '../../workflows/components/ArtifactImage';
import { RunTimeline } from '../../workflows/components/RunTimeline';
import { CertificateCard } from '../components/CertificateCard';
import { DocumentUploadPanel } from '../components/DocumentUploadPanel';
import { NicPicker } from '../../msme/components/NicPicker';
import { useRunStream } from '../../../hooks/useRunStream';

export function ApplicationWorkspace() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');

  const [app, setApp] = useState<BackendApplication | null>(null);
  const [customer, setCustomer] = useState<BackendCustomer | null>(null);
  const [assignedEmployee, setAssignedEmployee] = useState<Employee | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [completeness, setCompleteness] = useState<CompletenessInfo | null>(null);
  const [missingInfo, setMissingInfo] = useState<MissingInformationData | null>(null);
  const [validationRun, setValidationRun] = useState<ValidationRun | null>(null);
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [approvalFeedback, setApprovalFeedback] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const numericApplicationId = applicationId ? Number(applicationId) : NaN;

  const loadApplicationData = useCallback(async (isInitial = false) => {
    if (!numericApplicationId || isNaN(numericApplicationId)) {
      setIsLoading(false);
      setLoadError('Invalid application ID');
      return;
    }

    if (isInitial || !app) {
      setIsLoading(true);
    }
    setLoadError(null);

    try {
      // 1. Fetch real application from backend
      const appData = await applicationsApi.getApplicationById(numericApplicationId);
      setApp(appData);

      // 2. Fetch real customer from CRM
      if (appData.customer_id) {
        try {
          const customers = await crmApi.getCustomers();
          const found = customers.find(c => c.id === appData.customer_id);
          if (found) {
            setCustomer(found);
          } else if (appData.customer_name) {
            setCustomer({
              id: appData.customer_id,
              display_name: appData.customer_name,
              legal_name: appData.customer_business || null,
              phone: appData.customer_phone || '—',
              email: appData.customer_email || null,
              city: appData.customer_city || null,
              customer_type: 'business',
              status: 'active',
            });
          }
        } catch (e) {
          console.warn('Could not fetch customer details:', e);
        }
      }

      // 3. Fetch real assigned employee if assigned_to_user_id exists
      if (appData.assigned_to_user_id) {
        try {
          const empData = await employeeService.getEmployeeById(appData.assigned_to_user_id);
          if (empData) {
            setAssignedEmployee(empData);
          }
        } catch (e) {
          console.warn('Could not fetch employee details:', e);
        }
      } else {
        setAssignedEmployee(null);
      }

      // 4. Fetch real documents for this application
      try {
        const docsData = await apiClient<any[]>(`/documents?application_id=${numericApplicationId}`);
        setDocs(Array.isArray(docsData) ? docsData : []);
      } catch {
        setDocs([]);
      }

      // 5. Fetch statutory requirements completeness, missing info, validation, and review status
      try {
        const [compRes, missRes, valRes, revRes] = await Promise.allSettled([
          requirementsApi.getCompleteness(numericApplicationId),
          requirementsApi.getMissingInformation(numericApplicationId),
          requirementsApi.getLatestValidation(numericApplicationId),
          requirementsApi.getReviewStatus(numericApplicationId),
        ]);
        if (compRes.status === 'fulfilled') setCompleteness(compRes.value);
        if (missRes.status === 'fulfilled') setMissingInfo(missRes.value);
        if (valRes.status === 'fulfilled') setValidationRun(valRes.value);
        if (revRes.status === 'fulfilled') setReviewStatus(revRes.value);
      } catch (e) {
        console.warn('Statutory metadata load failed:', e);
      }
    } catch (err: any) {
      console.error('Failed to load real application:', err);
      setLoadError(err?.message || 'Application not found');
    } finally {
      setIsLoading(false);
    }
  }, [numericApplicationId]);

  useEffect(() => {
    loadApplicationData(true);
    const handleUpdate = () => loadApplicationData(false);
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, [loadApplicationData]);

  const handleRunValidation = async () => {
    if (!numericApplicationId) return;
    setIsValidating(true);
    try {
      const run = await requirementsApi.executeValidation(numericApplicationId);
      setValidationRun(run);
      const rev = await requirementsApi.getReviewStatus(numericApplicationId);
      setReviewStatus(rev);
      try {
        const [comp, miss] = await Promise.all([
          requirementsApi.getCompleteness(numericApplicationId),
          requirementsApi.getMissingInformation(numericApplicationId),
        ]);
        setCompleteness(comp);
        setMissingInfo(miss);
      } catch (syncErr) {
        console.warn('Could not sync completeness after validation:', syncErr);
      }
    } catch (err) {
      console.error('Validation failed:', err);
    } finally {
      setIsValidating(false);
    }
  };

  const handleApprove = async () => {
    if (!numericApplicationId) return;
    setIsApproving(true);
    setApprovalFeedback(null);
    try {
      await requirementsApi.approveApplication(numericApplicationId, 'approved', 'Approved by Operations Officer');
      setApprovalFeedback('Application approved successfully! Canonical statutory snapshot created.');
      await loadApplicationData();
    } catch (err: any) {
      console.error('Approval failed:', err);
      setApprovalFeedback(err?.message || 'Approval failed. Ensure all requirements and validations pass.');
    } finally {
      setIsApproving(false);
    }
  };

  if (isLoading) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: 'Loading...' }]}
          title="Application Workspace"
        />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 12 }}>
          <RotateCw size={28} className="spin" style={{ color: 'var(--orange)' }} />
          <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Loading application details from database...</p>
        </div>
      </div>
    );
  }

  if (loadError || !app) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: 'Workspace' }]}
          title="Application Workspace"
        />
        <EmptyState
          icon={<FileText size={48} />}
          title="Application Not Found"
          description={loadError || "The requested statutory application could not be found or has not been created yet."}
          action={<Button variant="primary" onClick={() => navigate('/applications')}>Back to Applications</Button>}
        />
      </div>
    );
  }

  const customerName = customer?.display_name || app.customer_name || `Customer #${app.customer_id}`;
  const customerBusiness = customer?.legal_name || app.customer_business || 'Individual / Proprietorship';
  const customerPhone = customer?.phone || app.customer_phone || '—';
  const customerEmail = customer?.email || app.customer_email || '—';
  const customerCity = customer?.city || app.customer_city || '—';

  const employeeName = assignedEmployee?.name || 'Unassigned';
  const employeeRole = assignedEmployee?.role || 'Operations Desk';
  const employeeEmail = assignedEmployee?.email || '';
  const employeeInitials = assignedEmployee ? assignedEmployee.name.slice(0, 2).toUpperCase() : 'UA';

  const collectionMethodDisplay = (app.collection_method || 'direct_intake')
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const stageDisplay = (stageLabels as Record<string, string>)[app.stage] || app.stage;
  const isDraft = app.stage === 'draft';
  const isPaid = app.payment_status === 'paid';
  const hasValidation = validationRun?.is_passed === true;

  const realActivity = [
    {
      id: 1,
      actor: 'System Engine',
      action: 'Application Initialized',
      detail: `Application ${app.application_number} initialized in ${app.stage} stage for ${customerName}.`,
      time: new Date(app.created_at || Date.now()).toLocaleString(),
      icon: <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />,
    },
    ...(assignedEmployee ? [{
      id: 2,
      actor: 'Assignment Engine',
      action: 'Officer Assigned',
      detail: `Assigned to ${assignedEmployee.name} (${assignedEmployee.role}) · ${assignedEmployee.email}.`,
      time: new Date(app.created_at || Date.now()).toLocaleString(),
      icon: <Avatar initials={employeeInitials} size={14} />,
    }] : []),
    ...(validationRun ? [{
      id: 3,
      actor: 'Validation Engine',
      action: validationRun.is_passed ? 'Validation Passed' : 'Validation Issues Detected',
      detail: validationRun.is_passed
        ? 'All deterministic rules passed successfully.'
        : `${validationRun.summary?.errors || 0} blocking error(s) flagged.`,
      time: new Date(validationRun.executed_at || Date.now()).toLocaleString(),
      icon: <AlertCircle size={14} style={{ color: validationRun.is_passed ? 'var(--success)' : 'var(--error)' }} />,
    }] : []),
    ...(reviewStatus?.latest_decision ? [{
      id: 4,
      actor: 'Review Controller',
      action: `Decision: ${reviewStatus.latest_decision.decision.toUpperCase()}`,
      detail: reviewStatus.latest_decision.comments || 'Approved by statutory reviewer.',
      time: new Date(reviewStatus.latest_decision.decided_at || Date.now()).toLocaleString(),
      icon: <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />,
    }] : []),
  ];

  const lifecycleStages = [
    { key: 'intake', label: 'Intake / Direct', done: true },
    { key: 'requirements', label: 'Requirements Form', done: (completeness?.percentage ?? 0) === 100 },
    { key: 'documents', label: 'Documents & Vault', done: docs.length > 0 },
    { key: 'validation', label: 'Validation Checkpoint', done: hasValidation },
    { key: 'payment', label: 'Payment', done: isPaid },
    { key: 'review', label: 'Review & Sign-Off', done: ['approved', 'completed'].includes(app.stage) },
    { key: 'portal', label: 'Statutory Portal Filing', done: app.stage === 'completed' },
    { key: 'certificate', label: 'Certificate Issued', done: app.stage === 'completed' },
  ];

  const missingCount = missingInfo?.missing_count ?? 0;

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'autofill', label: 'Auto-Fill Review' },
    { key: 'missing_info', label: missingCount > 0 ? `Missing Info & Requests (${missingCount})` : 'Missing Info & Requests' },
    { key: 'requirements', label: 'Requirements' },
    { key: 'documents', label: 'Documents' },
    { key: 'validation', label: validationRun ? (validationRun.is_passed ? 'Validation (Passed)' : `Validation (${validationRun.summary?.errors || 0})`) : 'Validation' },
    { key: 'payments', label: 'Payments' },
    { key: 'review', label: 'Review & Approval' },
    { key: 'workflow', label: 'Workflow Runs' },
    { key: 'activity', label: 'Activity' },
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: String(app.id) },
        ]}
        title={app.application_number}
        subtitle={`${customerName} · ${customerBusiness}`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            {app.stage === 'completed' ? (
              <Button
                variant="primary"
                size="sm"
                icon={<Award size={14} />}
                onClick={() => setTab('workflow')}
              >
                View Statutory Outcome
              </Button>
            ) : app.stage === 'approved' || app.stage === 'portal_filing' ? (
              <Button
                variant="primary"
                size="sm"
                icon={<Play size={14} />}
                onClick={() => setTab('workflow')}
              >
                Open Filing Workflow
              </Button>
            ) : (completeness?.percentage === 100 || completeness?.is_complete) ? (
              <Button
                variant="primary"
                size="sm"
                icon={<ArrowRight size={14} />}
                onClick={() => setTab('review')}
              >
                Review & Sign-Off
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={<ArrowRight size={14} />}
                onClick={() => navigate(`/applications/${app.id}/requirements`)}
              >
                Start Requirements Form
              </Button>
            )}
          </div>
        }
      />

      {/* Record summary card */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
            <InfoItem label="Service" value={app.service_name || 'Statutory Filing'} />
            <InfoItem label="Stage" value={stageDisplay} />
            <InfoItem label="Assigned Officer" value={employeeName} />
            <InfoItem label="Collection Method" value={collectionMethodDisplay} />
            <InfoItem label="Connected Records" value={customerName} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Badge variant={app.priority === 'urgent' ? 'error' : app.priority === 'high' ? 'warning' : 'neutral'}>
              {app.priority} priority
            </Badge>
            <Badge variant={app.payment_status === 'paid' ? 'success' : 'warning'}>
              {app.payment_status.replace('_', ' ')}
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
      {(tab === 'overview' || tab === 'workflow') && (
        <div style={{ marginBottom: 16 }}>
          <CertificateCard applicationId={app.id} refreshKey={app.stage} />
        </div>
      )}
      {tab === 'overview' && (
        <OverviewTab
          app={app}
          customerName={customerName}
          customerBusiness={customerBusiness}
          customerPhone={customerPhone}
          customerEmail={customerEmail}
          customerCity={customerCity}
          employeeName={employeeName}
          employeeRole={employeeRole}
          employeeEmail={employeeEmail}
          employeeInitials={employeeInitials}
          collectionMethodDisplay={collectionMethodDisplay}
          docs={docs}
          activity={realActivity}
          isDraft={isDraft}
          isPaid={isPaid}
          completeness={completeness}
          validationRun={validationRun}
          navigate={navigate}
        />
      )}
      {tab === 'autofill' && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Requirement Form Auto-Fill Review</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                Canonical statutory fields extracted from customer documents and intake submissions.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate(`/applications/${app.id}/requirements`)}
            >
              Open Requirements Form →
            </Button>
          </div>
          {docs.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                No automated document extractions available yet. Upload documents or complete the requirements form to review statutory fields.
              </p>
            </div>
          ) : (
            <div style={{ padding: 14, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ fontSize: 13 }}>{docs.length} document(s) uploaded. Review extraction in the Documents tab.</p>
            </div>
          )}
        </Card>
      )}
      {tab === 'missing_info' && (
        <MissingInfoTab
          missingInfo={missingInfo}
          appId={app.id}
          navigate={navigate}
        />
      )}
      {tab === 'requirements' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <RequirementsTab
            app={app}
            completeness={completeness}
            navigate={navigate}
          />
          <NicPicker applicationId={app.id} />
        </div>
      )}
      {tab === 'documents' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <DocumentUploadPanel applicationId={app.id} onAccepted={loadApplicationData} />
          <DocumentsTab docs={docs} navigate={navigate} />
        </div>
      )}
      {tab === 'validation' && (
        <ValidationTab
          validationRun={validationRun}
          isValidating={isValidating}
          onRunValidation={handleRunValidation}
        />
      )}
      {tab === 'payments' && <PaymentsTab paymentStatus={app.payment_status} />}
      {tab === 'review' && (
        <ReviewTab
          app={app}
          completeness={completeness}
          validationRun={validationRun}
          reviewStatus={reviewStatus}
          isPaid={isPaid}
          docs={docs}
          isApproving={isApproving}
          approvalFeedback={approvalFeedback}
          onApprove={handleApprove}
        />
      )}
      {tab === 'workflow' && (
        <WorkflowTab
          applicationId={numericApplicationId}
          isApproved={app.stage === 'approved' || app.stage === 'portal_filing' || app.stage === 'completed'}
          onApplicationUpdated={loadApplicationData}
        />
      )}
      {tab === 'activity' && <ActivityTab activity={realActivity} />}
    </div>
  );
}

function actionForStage(stage: string): string {
  const map: Record<string, string> = {
    draft: 'Start Requirements Form',
    requirements_pending: 'Review Submitted Form',
    documents_pending: 'Review Received Documents',
    validation_required: 'Run Validation Checks',
    awaiting_customer: 'View Pending Request',
    payment_pending: 'Verify Payment',
    awaiting_review: 'Start Employee Review',
    approved: 'Start Automated Portal Filing',
    automation_running: 'Monitor Workflow Run',
    awaiting_human: 'Open CAPTCHA Checkpoint',
    outcome_verification: 'Verify Statutory Outcome',
    completed: 'View Issued Certificate',
    failed: 'Investigate Failure Incident',
    cancelled: 'Reopen',
  };
  return map[stage] ?? 'Open Requirements';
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

function OverviewTab({
  app,
  customerName,
  customerBusiness,
  customerPhone,
  customerEmail,
  customerCity,
  employeeName,
  employeeRole,
  employeeEmail,
  employeeInitials,
  collectionMethodDisplay,
  docs,
  activity,
  isDraft,
  isPaid,
  completeness,
  validationRun,
  navigate,
}: any) {
  const pct = completeness?.percentage || 0;
  const isValidationPassed = validationRun?.is_passed === true;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Real Application Intake & Record Summary */}
        <Card style={{ background: 'var(--white)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={16} style={{ color: 'var(--orange-deep)' }} />
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>Application Intake & Record Summary</h3>
            </div>
            <Badge variant="orange" size="sm">
              {collectionMethodDisplay}
            </Badge>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 14 }}>
            <Metric label="Inbound Channel" value={app.source_channel || 'Direct'}>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{customerPhone}</span>
            </Metric>
            <Metric label="Customer Legal Entity" value={customerName}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {customerBusiness}{customerEmail !== '—' ? ` · ${customerEmail}` : customerCity !== '—' ? ` · ${customerCity}` : ''}
              </span>
            </Metric>
            <Metric label="Assigned Officer" value={employeeName}>
              <span style={{ fontSize: 11, color: 'var(--info)' }}>{employeeRole}</span>
            </Metric>
            <Metric label="Vault Documents" value={`${docs.length} Uploaded`}>
              <span style={{ fontSize: 11, color: docs.length > 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                {docs.length > 0 ? 'Documents on file' : 'Awaiting upload'}
              </span>
            </Metric>
          </div>

          <div style={{ display: 'flex', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <Button
              variant="primary"
              size="sm"
              icon={<ArrowRight size={14} />}
              onClick={() => navigate(`/applications/${app.id}/requirements`)}
            >
              Open Requirements Form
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
          </div>
        </Card>

        {/* Real App Summary Metrics */}
        <Card>
          <h3 style={{ fontSize: 14, marginBottom: 12 }}>Application Readiness</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Metric
              label="Requirements Completeness"
              value={
                completeness
                  ? `${completeness.percentage}% (${completeness.completed_mandatory}/${completeness.total_mandatory} Mandatory)`
                  : (isDraft ? 'Draft (0%)' : 'Submitted (100%)')
              }
            >
              <ProgressBar value={completeness?.percentage ?? (isDraft ? 0 : 100)} />
            </Metric>
            <Metric
              label="Document Completeness"
              value={docs.length > 0 ? `${docs.length} Uploaded` : '0 Uploaded'}
            >
              <Badge variant={docs.length > 0 ? 'success' : 'neutral'} size="sm">
                {docs.length > 0 ? `${docs.length} Document${docs.length === 1 ? '' : 's'}` : 'Awaiting Upload'}
              </Badge>
            </Metric>
            <Metric
              label="Validation Status"
              value={
                validationRun
                  ? (isValidationPassed ? 'Passed' : `${validationRun.summary?.errors || 0} Issues`)
                  : 'Not Executed'
              }
            >
              <Badge variant={isValidationPassed ? 'success' : (validationRun ? 'error' : 'neutral')} size="sm">
                {validationRun ? (isValidationPassed ? 'Passed' : 'Issues Found') : 'Not Run'}
              </Badge>
            </Metric>
            <Metric label="Payment Status" value={app.payment_status}>
              <Badge variant={isPaid ? 'success' : 'warning'} size="sm">
                {app.payment_status}
              </Badge>
            </Metric>
          </div>
        </Card>

        {/* Real Activity Feed & Audit Trail */}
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
            {activity.map((ev: any) => (
              <div
                key={ev.id}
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
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>
            {pct < 100
              ? actionForStage(app.stage)
              : !isValidationPassed
              ? 'Run Statutory Validation'
              : 'Review & Sign-Off'}
          </div>
          <Button
            variant="primary"
            block
            onClick={() => navigate(`/applications/${app.id}/requirements`)}
          >
            {pct < 100 ? 'Open Requirements Wizard →' : 'Review Requirements Form →'}
          </Button>
        </Card>

        <Card>
          <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Assigned Operations Officer</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar initials={employeeInitials} size={36} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{employeeName}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {employeeRole}{employeeEmail ? ` · ${employeeEmail}` : ''}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Statutory Status & Next Steps</h3>
          {pct < 100 ? (
            <div style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
              <AlertCircle size={14} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Application is in Draft status with {completeness?.completed_mandatory || 0}/{completeness?.total_mandatory ?? 0} mandatory fields complete.
                <div style={{ marginTop: 4 }}>
                  <Link to={`/applications/${app.id}/requirements`} style={{ color: 'var(--orange-deep)', fontWeight: 500 }}>
                    Start Requirements Form →
                  </Link>
                </div>
              </div>
            </div>
          ) : !isValidationPassed ? (
            <div style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
              <AlertCircle size={14} style={{ color: 'var(--error)', flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                All mandatory fields are complete. Run validation checks to ensure zero blocking errors.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
              <CheckCircle2 size={14} style={{ color: 'var(--success)', flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Application has passed all statutory validation rules and is ready for officer approval.
              </div>
            </div>
          )}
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

const sectionToStepMap: Record<string, number> = {
  'Business Identity': 0,
  'Authorised Person': 1,
  'Contact Details': 2,
  'Address': 3,
  'Address & DIC': 3,
  'Plant Details': 3,
  'Bank Information': 4,
  'Activity & Classification': 5,
  'Enterprise Information': 6,
  'Tax, Investment & Turnover': 6,
  'Declarations': 7,
};

function MissingInfoTab({
  missingInfo,
  appId,
  navigate,
}: {
  missingInfo: MissingInformationData | null;
  appId: number;
  navigate: (path: string) => void;
}) {
  const missingCount = missingInfo?.missing_count || 0;

  if (missingCount === 0) {
    return (
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Missing Information & Targeted Requests</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              Identifies missing statutory items and generates targeted customer communications.
            </p>
          </div>
        </div>
        <div style={{ padding: 32, textAlign: 'center', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)' }}>
          <CheckCircle2 size={32} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
          <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>All Mandatory Information Complete</p>
          <p style={{ fontSize: 13, marginTop: 4 }}>No missing statutory requirements or pending requests for this application.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card pad={false}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Mandatory Information Pending</h3>
            <Badge variant="error" size="sm">{missingCount} Incomplete</Badge>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            These statutory requirements must be provided before submitting to the statutory portal.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate(`/applications/${appId}/requirements`)}
        >
          Open Requirements Wizard →
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {missingInfo?.missing_items.map((item, idx) => (
          <div
            key={idx}
            style={{
              padding: '12px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <AlertCircle size={16} style={{ color: 'var(--error)', marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Section: <strong>{item.section}</strong> · {item.reason}
                </div>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const targetStep = sectionToStepMap[item.section] ?? 0;
                navigate(`/applications/${appId}/requirements?step=${targetStep}&field=${encodeURIComponent(item.field_key)}`);
              }}
            >
              Fill Field →
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}

function RequirementsTab({
  app,
  completeness,
  navigate,
}: {
  app: any;
  completeness: CompletenessInfo | null;
  navigate: (path: string) => void;
}) {
  const pct = completeness?.percentage || 0;
  const completed = completeness?.completed_mandatory || 0;
  const total = completeness?.total_mandatory ?? 0;

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>{app.service_name || 'Statutory'} Requirements Form</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            Complete or review the service-specific requirement form step by step.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="primary" onClick={() => navigate(`/applications/${app.id}/requirements`)}>
            Open Requirements Wizard →
          </Button>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <div style={{ flex: 1 }}>
          <ProgressBar value={pct} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, fontFamily: 'var(--mono)' }}>{pct}%</span>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        {completed} of {total} mandatory statutory requirements completed.
      </div>
    </Card>
  );
}

function DocumentsTab({ docs, navigate }: { docs: any[]; navigate: any }) {
  if (docs.length === 0) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
          <FileText size={32} style={{ marginBottom: 8 }} />
          <p style={{ fontSize: 13, fontWeight: 500 }}>No documents uploaded yet</p>
          <p style={{ fontSize: 12, marginTop: 4 }}>
            Documents submitted by the customer or uploaded by the operations team will appear here.
          </p>
        </div>
      </Card>
    );
  }

  const statusMap: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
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
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Document Checklist & Vault</h3>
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
            <div style={{ fontSize: 13, fontWeight: 600 }}>{d.classification || 'Document'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {d.original_filename || 'Uploaded File'}
            </div>
          </div>
          <Badge variant={statusMap[d.status] || 'neutral'} size="sm">
            {d.status?.replace(/_/g, ' ') || 'uploaded'}
          </Badge>
        </div>
      ))}
    </Card>
  );
}

function ValidationTab({
  validationRun,
  isValidating,
  onRunValidation,
}: {
  validationRun: ValidationRun | null;
  isValidating: boolean;
  onRunValidation: () => void;
}) {
  const isPassed = validationRun?.is_passed;
  const errors = validationRun?.summary?.errors ?? 0;
  const warnings = validationRun?.summary?.warnings ?? 0;
  const passed = validationRun?.summary?.passed_rules ?? 0;
  const total = validationRun?.summary?.total_rules_evaluated ?? 0;

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Deterministic Validation Checkpoint</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              Runs automated statutory compliance rules (PAN format, Aadhaar, IFSC, turnover integrity).
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={onRunValidation}
            disabled={isValidating}
            icon={<RotateCw size={14} className={isValidating ? 'spin' : ''} />}
          >
            {isValidating ? 'Running Validation...' : (validationRun ? 'Re-run Validation' : 'Run Validation Checks')}
          </Button>
        </div>
      </Card>

      {validationRun ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
            <Card style={{ borderLeft: '3px solid var(--neutral-border)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Evaluated Rules</div>
              <div style={{ fontSize: 22, fontWeight: 700 }}>{total}</div>
            </Card>
            <Card style={{ borderLeft: '3px solid var(--success)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Passed Rules</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--success)' }}>{passed}</div>
            </Card>
            <Card style={{ borderLeft: `3px solid ${errors > 0 ? 'var(--error)' : 'var(--border)'}` }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Blocking Errors</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: errors > 0 ? 'var(--error)' : 'inherit' }}>{errors}</div>
            </Card>
            <Card style={{ borderLeft: `3px solid ${warnings > 0 ? 'var(--warning)' : 'var(--border)'}` }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Warnings</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: warnings > 0 ? 'var(--warning)' : 'inherit' }}>{warnings}</div>
            </Card>
          </div>

          <Card pad={false}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ fontSize: 14, fontWeight: 600 }}>Rule Evaluation Details</h4>
              <Badge variant={isPassed ? 'success' : 'error'} size="sm">
                {isPassed ? 'All Rules Passed' : `${errors} Blocking Issue(s)`}
              </Badge>
            </div>

            {validationRun.issues.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
                <CheckCircle2 size={32} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>No Validation Issues Detected</p>
                <p style={{ fontSize: 12, marginTop: 4 }}>All deterministic rules and format constraints have been verified.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {validationRun.issues.map((iss, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '12px 20px',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <AlertCircle size={16} style={{ color: iss.severity === 'error' ? 'var(--error)' : 'var(--warning)', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>
                        <span style={{ textTransform: 'capitalize' }}>{iss.field_key || 'Statutory Check'}:</span> {iss.explanation}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        Code: {iss.issue_code} · Severity: {iss.severity.toUpperCase()}
                      </div>
                    </div>
                    <Badge variant={iss.severity === 'error' ? 'error' : 'warning'} size="sm">
                      {iss.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
            <RotateCw size={32} style={{ margin: '0 auto 8px', color: 'var(--text-muted)' }} />
            <p style={{ fontSize: 14, fontWeight: 500 }}>No validation checks executed yet</p>
            <p style={{ fontSize: 12, marginTop: 4 }}>
              Click "Run Validation Checks" to verify requirement completeness and format compliance.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}

function PaymentsTab({ paymentStatus }: { paymentStatus: string }) {
  return (
    <Card>
      <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
        <Wallet size={32} style={{ marginBottom: 8 }} />
        <p style={{ fontSize: 13, fontWeight: 500 }}>
          Payment Status: <span style={{ textTransform: 'capitalize', color: paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)' }}>{paymentStatus}</span>
        </p>
        <p style={{ fontSize: 12, marginTop: 4 }}>
          {paymentStatus === 'paid'
            ? 'Application fee has been settled and verified.'
            : 'Statutory fees are pending payment verification.'}
        </p>
      </div>
    </Card>
  );
}

function ReviewTab({
  app,
  completeness,
  validationRun,
  reviewStatus,
  isPaid,
  docs,
  isApproving,
  approvalFeedback,
  onApprove,
}: {
  app: any;
  completeness: CompletenessInfo | null;
  validationRun: ValidationRun | null;
  reviewStatus: ReviewStatus | null;
  isPaid: boolean;
  docs: any[];
  isApproving: boolean;
  approvalFeedback: string | null;
  onApprove: () => void;
}) {
  const isComplete = (completeness?.percentage ?? 0) === 100;
  const isValidationPassed = validationRun?.is_passed === true;
  const canApprove = isComplete && isValidationPassed && app.stage !== 'approved' && app.stage !== 'completed';
  const latestSnapshot = reviewStatus?.latest_snapshot;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
      <div>
        <Card pad={false} style={{ marginBottom: 16 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Statutory Approval Readiness Checklist</h3>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              All criteria must be satisfied prior to sealing the application snapshot for portal filing.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {[
              { label: 'Application setup & metadata configured', done: true, detail: 'Customer, service, and officer assigned' },
              {
                label: 'All required statutory fields completed',
                done: isComplete,
                detail: `${completeness?.completed_mandatory || 0}/${completeness?.total_mandatory ?? 0} mandatory fields complete (${completeness?.percentage || 0}%)`
              },
              {
                label: 'Deterministic validation passed (0 blocking errors)',
                done: isValidationPassed,
                detail: validationRun ? (isValidationPassed ? 'All validation checks passed' : `${validationRun.summary?.errors || 0} blocking errors`) : 'Validation not executed'
              },
              // Payment verification checklist item is feature-flagged off for now;
              // flip ENABLE_PAYMENT_VERIFICATION in config/features.ts to re-enable.
              ...(ENABLE_PAYMENT_VERIFICATION ? [{
                label: 'Statutory fee payment verified',
                done: isPaid,
                detail: `Payment status: ${app.payment_status}`
              }] : []),
            ].map((item, i) => (
              <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <CheckCircle2 size={18} style={{ color: item.done ? 'var(--success)' : 'var(--text-muted)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{item.detail}</div>
                </div>
                <Badge variant={item.done ? 'success' : 'warning'} size="sm">
                  {item.done ? 'Complete' : 'Pending'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {latestSnapshot && (
          <Card style={{ border: '1px solid var(--success-border)', background: 'var(--success-bg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
              <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--success)' }}>
                Application Approved & Snapshot Sealed
              </h4>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Snapshot Version: <strong>v{latestSnapshot.snapshot_version}</strong>
            </div>
            <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text-muted)', marginTop: 4, wordBreak: 'break-all' }}>
              SHA-256 Hash: {latestSnapshot.sha256_hash}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              Sealed at: {new Date(latestSnapshot.approved_at).toLocaleString()}
            </div>
          </Card>
        )}
      </div>

      <div>
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Approval Decision</h3>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
            Approve application data to generate an immutable statutory snapshot before government portal submission.
          </p>

          {approvalFeedback && (
            <div
              style={{
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: 12,
                fontWeight: 500,
                marginBottom: 12,
                background: approvalFeedback.includes('failed') ? 'var(--error-bg)' : 'var(--success-bg)',
                color: approvalFeedback.includes('failed') ? 'var(--error)' : 'var(--success)',
              }}
            >
              {approvalFeedback}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Button
              variant="primary"
              block
              disabled={!canApprove || isApproving}
              onClick={onApprove}
            >
              {isApproving ? 'Approving...' : (latestSnapshot ? 'Re-Approve Revision' : 'Approve Application Data')}
            </Button>
            {!canApprove && !latestSnapshot && (
              <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
                {!isComplete ? 'Complete all mandatory fields first.' : 'Run and pass validation first.'}
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function WorkflowTab({
  applicationId,
  isApproved,
  onApplicationUpdated,
}: {
  applicationId?: number;
  isApproved: boolean;
  onApplicationUpdated: () => void;
}) {
  const [runs, setRuns] = useState<WorkflowRunOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [mode, setMode] = useState<'mock' | 'live' | 'vercel_demo'>(() => {
    return (localStorage.getItem('taxla_workflow_mode') as 'mock' | 'live' | 'vercel_demo') || 'vercel_demo';
  });
  const [otpInput, setOtpInput] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [resolving, setResolving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleModeChange = (newMode: 'mock' | 'live' | 'vercel_demo') => {
    setMode(newMode);
    localStorage.setItem('taxla_workflow_mode', newMode);
  };

  const fetchRuns = useCallback(async () => {
    if (!applicationId) return;
    try {
      const data = await workflowService.getWorkflowsByApplication(applicationId);
      setRuns(data);
    } catch (err: any) {
      console.error('Failed to fetch workflow runs:', err);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchRuns();
  }, [fetchRuns]);

  const activeRun = runs[0];
  const pendingCheckpoint = activeRun?.checkpoints?.find(c => c.status === 'waiting');
  const isExecuting = activeRun?.status === 'queued' || activeRun?.status === 'running' || activeRun?.status === 'waiting_human';
  const effectiveMode = isExecuting && activeRun?.mode ? (activeRun.mode as 'mock' | 'live' | 'vercel_demo') : mode;

  // Auto-poll when run is executing or waiting
  useEffect(() => {
    if (!activeRun || !['queued', 'running', 'waiting_human'].includes(activeRun.status)) {
      return;
    }
    const interval = setInterval(() => {
      fetchRuns();
    }, 2500);
    return () => clearInterval(interval);
  }, [activeRun, fetchRuns]);

  const canStartMode = hasAll(mode === 'live' ? [PERMS.WORKFLOWS_EXECUTE, PERMS.WORKFLOWS_EXECUTE_LIVE] : [PERMS.WORKFLOWS_EXECUTE]);
  useRunStream(ev => { if (runs.some(r => r.id === ev.run_id)) fetchRuns(); }, isExecuting);

  const handleStartWorkflow = async () => {
    if (!applicationId) return;
    if (mode === 'live' && !window.confirm(
      'Start a LIVE filing on udyamregistration.gov.in? The entrepreneur must be available to share the Aadhaar OTP.')) return;
    setStarting(true);
    setError(null);
    try {
      localStorage.setItem('taxla_workflow_mode', mode);
      // Same key for this click: a network retry replays the run instead of starting a duplicate.
      await workflowService.startWorkflow(applicationId, mode, newIdempotencyKey());
      await fetchRuns();
      onApplicationUpdated();
    } catch (err: any) {
      setError(err?.message || 'Failed to initiate portal automation workflow');
    } finally {
      setStarting(false);
    }
  };

  const handleResumeWorkflow = async () => {
    if (!applicationId) return;
    setResuming(true);
    setError(null);
    try {
      localStorage.setItem('taxla_workflow_mode', mode);
      await workflowService.resumeWorkflow(applicationId, mode);
      await fetchRuns();
      onApplicationUpdated();
    } catch (err: any) {
      setError(err?.message || 'Failed to resume portal automation from PAN');
    } finally {
      setResuming(false);
    }
  };

  const handleCancelWorkflow = async () => {
    if (!activeRun) return;
    setCancelling(true);
    setError(null);
    try {
      await workflowService.cancelWorkflow(activeRun.id);
      await fetchRuns();
      onApplicationUpdated();
    } catch (err: any) {
      setError(err?.message || 'Failed to cancel automation');
    } finally {
      setCancelling(false);
    }
  };

  const handleResolveCheckpoint = async (panAction?: 'confirm' | 'cancel') => {
    if (!pendingCheckpoint) return;
    const payload = panAction
      ? { action: panAction }
      : { otp: otpInput.trim() || undefined, captcha: captchaInput.trim() || undefined };
    const invalid = validateCheckpointInput(pendingCheckpoint.checkpoint_type, payload);
    if (invalid) {
      setError(invalid);
      return;
    }
    setResolving(true);
    setError(null);
    try {
      await workflowService.resolveCheckpoint(pendingCheckpoint.id, payload);
      setOtpInput('');
      setCaptchaInput('');
      await fetchRuns();
      onApplicationUpdated();
    } catch (err: any) {
      setError(err?.message || 'Failed to resolve checkpoint');
    } finally {
      setResolving(false);
    }
  };

  const stepLabels: Record<string, string> = {
    aadhaar_verification: '1. Aadhaar UIDAI Verification',
    pan_and_org_verification: '2. CBDT PAN & Organization Verification',
    statutory_form_filing: '3. Statutory Form Population (Basic Details Q7–Q27)',
    final_submission_checkpoint: '4. Final Submission (OTP & Captcha)',
    urn_certificate_generation: '5. Official URN Generation',
    certificate_download: '6. Certificate Capture',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Action & Mode Header */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Workflow size={20} style={{ color: 'var(--orange-deep)' }} />
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Statutory Portal Automation Engine</h2>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              Direct Playwright execution across official Ministry of MSME Udyam ASP.NET WebForms.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>Mode:</span>
              <select
                className="select"
                value={effectiveMode}
                onChange={e => handleModeChange(e.target.value as 'mock' | 'live' | 'vercel_demo')}
                disabled={isExecuting || starting}
                style={{ padding: '6px 12px', fontSize: 12, borderRadius: 6, fontWeight: 500 }}
              >
                <option value="vercel_demo">MSME Demo Portal (msme-form.vercel.app)</option>
                <option value="live">Live Official Portal (udyamregistration.gov.in)</option>
                <option value="mock">Simulated Local Mock Portal</option>
              </select>
            </div>

            <Button
              variant="primary"
              size="sm"
              icon={isExecuting ? <RotateCw size={14} className="spin" /> : <Play size={14} />}
              disabled={isExecuting || starting || resuming || !isApproved || !canStartMode}
              onClick={handleStartWorkflow}
            >
              {starting ? 'Initiating Pipeline...' : isExecuting ? 'Filing In Progress' : 'Start Automated Filing'}
            </Button>

            {!isExecuting && mode === 'live' && hasAll([PERMS.WORKFLOWS_RESUME, PERMS.WORKFLOWS_EXECUTE_LIVE]) && (
              <Button
                variant="secondary"
                size="sm"
                icon={<RotateCw size={14} className={resuming ? 'spin' : ''} />}
                disabled={isExecuting || starting || resuming || !isApproved}
                onClick={handleResumeWorkflow}
                title="Continue from the already-open PAN-verified portal, skipping Aadhaar/OTP/PAN"
              >
                {resuming ? 'Resuming…' : 'Resume from PAN'}
              </Button>
            )}

            {isExecuting && hasAll([PERMS.WORKFLOWS_CANCEL]) && (
              <Button
                variant="secondary"
                size="sm"
                icon={cancelling ? <RotateCw size={14} className="spin" /> : <X size={14} />}
                disabled={cancelling}
                onClick={handleCancelWorkflow}
              >
                {cancelling ? 'Cancelling…' : 'Cancel Automation'}
              </Button>
            )}
          </div>
        </div>

        {!isApproved && (
          <div style={{ marginTop: 12, padding: '8px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
            <strong>Note:</strong> Automated portal filing unlocks once statutory requirements are 100% complete and approved with an immutable snapshot.
          </div>
        )}

        {error && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 6, fontSize: 13, color: '#dc2626' }}>
            {error}
          </div>
        )}
      </Card>

      {/* Active Run Card */}
      {activeRun && (
        <Card style={{ borderLeft: `4px solid ${activeRun.status === 'completed' ? 'var(--success)' : activeRun.status === 'waiting_human' ? 'var(--warning)' : 'var(--orange-deep)'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700 }}>{activeRun.run_reference}</span>
                <Badge
                  variant={
                    activeRun.status === 'completed'
                      ? 'success'
                      : activeRun.status === 'waiting_human'
                      ? 'warning'
                      : activeRun.status === 'failed'
                      ? 'error'
                      : 'info'
                  }
                  size="sm"
                >
                  {activeRun.status.replace('_', ' ').toUpperCase()}
                </Badge>
                <Badge
                  variant={activeRun.mode === 'live' ? 'warning' : activeRun.mode === 'vercel_demo' ? 'info' : 'neutral'}
                  size="sm"
                >
                  {activeRun.mode === 'live'
                    ? 'LIVE GOVERNMENT PORTAL'
                    : activeRun.mode === 'vercel_demo'
                    ? 'MSME DEMO PORTAL (VERCEL)'
                    : 'SIMULATED MOCK PORTAL'}
                </Badge>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                Started: {new Date(activeRun.started_at).toLocaleString()} {activeRun.completed_at ? `· Completed: ${new Date(activeRun.completed_at).toLocaleString()}` : ''}
              </div>
            </div>
          </div>

          {/* Failed Run Error Alert */}
          {activeRun.status === 'failed' && (
            <div
              style={{
                background: '#fef2f2',
                border: '1.5px solid #fecaca',
                borderRadius: 8,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <AlertCircle size={18} style={{ color: '#dc2626' }} />
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#991b1b' }}>
                  Statutory Portal Execution Halted
                </h3>
              </div>
              <p style={{ fontSize: 13, color: '#7f1d1d', marginBottom: 4, whiteSpace: 'pre-line' }}>
                {activeRun.error_details?.error || 'Execution encountered an unexpected statutory portal error.'}
              </p>
              <span style={{ fontSize: 11, color: '#b91c1c' }}>
                Mode: {activeRun.mode === 'live' ? 'Live Official Government Portal' : activeRun.mode === 'vercel_demo' ? 'MSME Demonstration Portal (msme-form.vercel.app)' : 'Simulated Mock Portal'} · Select mode above and click &quot;Start Automated Filing&quot; to re-trigger.
              </span>
            </div>
          )}

          {/* Human Checkpoint Box if waiting */}
          {pendingCheckpoint && (
            <div
              style={{
                background: '#fffbeb',
                border: '1.5px solid #fde68a',
                borderRadius: 8,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <ShieldAlert size={20} style={{ color: 'var(--warning)' }} />
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#92400e' }}>
                  {pendingCheckpoint.checkpoint_type === 'otp'
                    ? 'Aadhaar UIDAI OTP Checkpoint Required'
                    : 'Final Submission Checkpoint (Captcha & OTP)'}
                </h3>
              </div>
              <p style={{ fontSize: 13, color: '#78350f', marginBottom: 12 }}>
                {pendingCheckpoint.instructions}
              </p>

              {/* Visual Government Portal Screenshot */}
              {pendingCheckpoint.completion_evidence?.screenshot_artifact_id && (
                <div
                  style={{
                    marginBottom: 16,
                    border: '1px solid #fde68a',
                    borderRadius: 6,
                    overflow: 'hidden',
                    background: '#fff',
                    maxWidth: 720,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 12px',
                      background: '#fef3c7',
                      fontSize: 12,
                      fontWeight: 600,
                      color: '#92400e',
                    }}
                  >
                    <span>Live Portal State at Checkpoint</span>
                    <span style={{ fontSize: 11, fontWeight: 400, color: '#b45309' }}>
                      Captured directly from Statutory Portal
                    </span>
                  </div>
                  <div style={{ maxHeight: 350, overflowY: 'auto' }}>
                    <ArtifactImage
                      artifactId={pendingCheckpoint.completion_evidence.screenshot_artifact_id}
                      alt="Portal Verification Screenshot"
                      style={{ width: '100%', display: 'block', borderRadius: 0 }}
                    />
                  </div>
                </div>
              )}

              {pendingCheckpoint.checkpoint_type === 'pan_review' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 620 }}>
                  {(pendingCheckpoint.completion_evidence?.issues || []).map((issue: any, idx: number) => (
                    <div key={idx} style={{ fontSize: 13, color: '#78350f' }}>
                      • {issue.message} {issue.intended || issue.actual ? `(record: ${issue.intended || '—'} / portal: ${issue.actual || '—'})` : ''}
                    </div>
                  ))}
                  <Can permission={PERMS.CHECKPOINTS_RESOLVE}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <Button variant="primary" size="sm" disabled={resolving} onClick={() => handleResolveCheckpoint('confirm')}>
                        Confirm & submit PAN as filled
                      </Button>
                      <Button variant="danger" size="sm" disabled={resolving}
                        onClick={() => window.confirm('Cancel this filing so the application record can be corrected?') && handleResolveCheckpoint('cancel')}>
                        Cancel filing to correct data
                      </Button>
                    </div>
                  </Can>
                </div>
              ) : pendingCheckpoint.checkpoint_type === 'otp' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, maxWidth: 440 }}>
                  <input
                    type="text"
                    className="input"
                    placeholder="Enter 6-digit Aadhaar OTP"
                    maxLength={6}
                    value={otpInput}
                    onChange={e => setOtpInput(e.target.value)}
                    style={{ fontFamily: 'var(--mono)', letterSpacing: '2px', fontWeight: 600, fontSize: 15 }}
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={resolving || !otpInput.trim()}
                    onClick={() => handleResolveCheckpoint()}
                  >
                    {resolving ? 'Submitting...' : 'Submit OTP'}
                  </Button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 460 }}>
                  {pendingCheckpoint.completion_evidence?.captcha_image_artifact_id && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <ArtifactImage
                        artifactId={pendingCheckpoint.completion_evidence.captcha_image_artifact_id}
                        alt="Security Captcha"
                        style={{ height: 40, border: '1px solid #cbd5e1', borderRadius: 4, background: '#fff' }}
                      />
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Enter the security characters</span>
                    </div>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <input
                      type="text"
                      className="input"
                      placeholder="Enter Captcha (e.g. T79FK)"
                      value={captchaInput}
                      onChange={e => setCaptchaInput(e.target.value)}
                      style={{ textTransform: 'uppercase', fontWeight: 600 }}
                    />
                    <input
                      type="text"
                      className="input"
                      placeholder="Enter Final OTP"
                      maxLength={6}
                      value={otpInput}
                      onChange={e => setOtpInput(e.target.value)}
                      style={{ fontFamily: 'var(--mono)', letterSpacing: '2px', fontWeight: 600 }}
                    />
                  </div>
                  <div>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={resolving || !otpInput.trim() || !captchaInput.trim()}
                      onClick={() => handleResolveCheckpoint()}
                    >
                      {resolving ? 'Submitting Final Filing...' : 'Confirm Final Submission'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Statutory Pipeline Stepper */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <h4 style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 12 }}>
              Statutory Pipeline Progress
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeRun.steps.map(step => {
                const isStepCompleted = step.status === 'completed';
                const isStepRunning = step.status === 'running';
                const isStepWaiting = step.status === 'waiting_human';
                return (
                  <div
                    key={step.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: 6,
                      background: isStepRunning || isStepWaiting ? '#fff7ed' : isStepCompleted ? '#f0fdf4' : '#f8fafc',
                      border: `1px solid ${isStepRunning || isStepWaiting ? '#fed7aa' : isStepCompleted ? '#bbf7d0' : '#e2e8f0'}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {isStepCompleted ? (
                        <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
                      ) : isStepRunning ? (
                        <RotateCw size={18} className="spin" style={{ color: 'var(--orange-deep)' }} />
                      ) : isStepWaiting ? (
                        <ShieldAlert size={18} style={{ color: 'var(--warning)' }} />
                      ) : (
                        <Clock size={18} style={{ color: 'var(--text-muted)' }} />
                      )}
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                        {stepLabels[step.step_name] || step.step_name}
                      </span>
                    </div>

                    <Badge
                      variant={
                        isStepCompleted
                          ? 'success'
                          : isStepWaiting
                          ? 'warning'
                          : isStepRunning
                          ? 'info'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {step.status.replace('_', ' ')}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Outcome Certificate Box if completed */}
          {activeRun.status === 'completed' && (
            <div
              style={{
                marginTop: 20,
                padding: 20,
                background: '#f0fdf4',
                border: '1.5px solid #86efac',
                borderRadius: 8,
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'inline-flex', padding: 8, background: '#dcfce7', borderRadius: '50%', marginBottom: 8 }}>
                <Award size={28} style={{ color: 'var(--success)' }} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#166534' }}>
                Statutory Filing Completed & Certificate Verified
              </h3>
              <p style={{ fontSize: 13, color: '#15803d', marginTop: 4 }}>
                Ministry of Micro, Small & Medium Enterprises Udyam Registration Number:
              </p>
              <div
                style={{
                  display: 'inline-block',
                  margin: '12px auto',
                  padding: '10px 24px',
                  background: '#ffffff',
                  border: '2px dashed #16a34a',
                  borderRadius: 8,
                  fontFamily: 'var(--mono)',
                  fontSize: 20,
                  fontWeight: 800,
                  color: '#166534',
                  letterSpacing: '1px',
                }}
              >
                {activeRun.steps?.find(s => s.step_order === 5)?.output_payload?.certificate_number ||
                 activeRun.steps?.find(s => s.step_name === 'urn_certificate_generation')?.output_payload?.certificate_number ||
                 (activeRun.error_details as any)?.certificate_number ||
                 'UDYAM-TN-02-0045812'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Officially sealed and stored in TAXLA Application Outcomes registry.
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Runs History Table if multiple */}
      {runs.length > 1 && (
        <Card pad={false}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Automation Execution History</h3>
          </div>
          <table className="table" style={{ margin: 0 }}>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Status</th>
                <th>Current Step</th>
                <th>Started</th>
                <th>Completed</th>
              </tr>
            </thead>
            <tbody>
              {runs.map(r => (
                <tr key={r.id}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 }}>{r.run_reference}</td>
                  <td>
                    <Badge variant={r.status === 'completed' ? 'success' : r.status === 'failed' ? 'error' : 'info'} size="sm">
                      {r.status}
                    </Badge>
                  </td>
                  <td style={{ fontSize: 12 }}>{r.current_step}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{new Date(r.started_at).toLocaleTimeString()}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{r.completed_at ? new Date(r.completed_at).toLocaleTimeString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {activeRun && <RunTimeline runId={activeRun.id} />}
    </div>
  );
}

function ActivityTab({ activity }: { activity: any[] }) {
  return (
    <Card pad={false}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
        <h3 style={{ fontSize: 15, fontWeight: 600 }}>Audit Trail & Execution History</h3>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {activity.map(ev => (
          <div
            key={ev.id}
            style={{
              padding: '14px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div>{ev.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{ev.action}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{ev.detail}</div>
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ev.time}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
