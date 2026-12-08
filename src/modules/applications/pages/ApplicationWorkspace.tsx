import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileText, CheckCircle2, AlertCircle, Clock, Wallet,
  Workflow, ArrowRight, RotateCw,
  Play, ShieldAlert, Award, X, MonitorPlay, Globe, Power, ClipboardEdit, Check, Lock, Upload, ShieldCheck, Hourglass, XCircle, Trash2,
} from 'lucide-react';
import { Card, Badge, Avatar, Button, ProgressBar, PageHeader } from '../../../components/ui';
import { NextActionCard, Section, type ActionTone } from '../../../components/journey/Journey';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ENABLE_PROCESSING_QUEUE, ENABLE_PAYMENT_VERIFICATION } from '../../../config/features';
import { stageLabels, syncDatabaseState } from '../../../data/mockData';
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
  isManualControl,
  type WorkflowRunOut,
} from '../../../services/api/workflow.service';
import { LiveViewPanel } from '../../workflows/components/LiveViewPanel';
import { ManualControlBar } from '../../workflows/components/ManualControlBar';
import { launchWithBrowserGuard, openManualWithGuard } from '../../workflows/browserGuard';
import { useBrowserSession } from '../../../hooks/useBrowserSession';
import apiClient from '../../../services/api/api-client';
import { validateCheckpointInput } from '../../../services/api/workflow.service';
import { newIdempotencyKey } from '../../../services/api/interceptors';
import { Can } from '../../../components/auth/Can';
import { PERMS, hasAll, hasPermission } from '../../../services/api/permissions';
import { ArtifactImage } from '../../workflows/components/ArtifactImage';
import { CertificateCard } from '../components/CertificateCard';
import { DocumentExtractionPanel } from '../components/DocumentExtractionPanel';
import { DeleteApplicationModal } from '../components/DeleteApplicationModal';
import { wizardSteps } from './RequirementsWizard';
import { stepForField, labelForField } from '../../msme/constants/udyamFields';
import { useRunStream } from '../../../hooks/useRunStream';

export function ApplicationWorkspace() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  // The active tab lives in the URL (?tab=...) so links from other pages open the right place.
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = normalizeTab(searchParams.get('tab'));
  const setTab = useCallback((key: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (key === 'overview') next.delete('tab'); else next.set('tab', key);
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const [app, setApp] = useState<BackendApplication | null>(null);
  const [liveOpen, setLiveOpen] = useState(false);
  const [customer, setCustomer] = useState<BackendCustomer | null>(null);
  const [assignedEmployee, setAssignedEmployee] = useState<Employee | null>(null);
  const [docs, setDocs] = useState<any[]>([]);
  const [completeness, setCompleteness] = useState<CompletenessInfo | null>(null);
  const [missingInfo, setMissingInfo] = useState<MissingInformationData | null>(null);
  const [validationRun, setValidationRun] = useState<ValidationRun | null>(null);
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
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

    // Only the first load shows the full-page loader. (`app` here is the value from the first render - the
    // callback only depends on the id - so checking it would unmount the open tab on every refresh.)
    if (isInitial) {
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
      setApprovalFeedback('Approved. The data is now locked for portal filing.');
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
          back="/services/udyam"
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
          back="/services/udyam"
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
  const isPaid = app.payment_status === 'paid';

  const realActivity = [
    {
      id: 1,
      actor: 'System',
      action: 'Application created',
      detail: `${app.application_number} created for ${customerName}.`,
      time: new Date(app.created_at || Date.now()).toLocaleString(),
      icon: <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />,
    },
    ...(assignedEmployee ? [{
      id: 2,
      actor: 'Assignment',
      action: 'Officer assigned',
      detail: `Assigned to ${assignedEmployee.name} (${assignedEmployee.role}) · ${assignedEmployee.email}.`,
      time: new Date(app.created_at || Date.now()).toLocaleString(),
      icon: <Avatar initials={employeeInitials} size={14} />,
    }] : []),
    ...(validationRun ? [{
      id: 3,
      actor: 'Validation',
      action: validationRun.is_passed ? 'Checks passed' : 'Checks found issues',
      detail: validationRun.is_passed
        ? 'All validation rules passed.'
        : `${validationRun.summary?.errors || 0} blocking error(s) found.`,
      time: new Date(validationRun.executed_at || Date.now()).toLocaleString(),
      icon: <AlertCircle size={14} style={{ color: validationRun.is_passed ? 'var(--success)' : 'var(--error)' }} />,
    }] : []),
    ...(reviewStatus?.latest_decision ? [{
      id: 4,
      actor: 'Review',
      action: `Decision: ${reviewStatus.latest_decision.decision}`,
      detail: reviewStatus.latest_decision.comments || 'Approved by reviewer.',
      time: new Date(reviewStatus.latest_decision.decided_at || Date.now()).toLocaleString(),
      icon: <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />,
    }] : []),
  ];

  // ------------------------------------------------------------------ one source of truth for progress
  const progress = computeProgress({
    stage: app.stage,
    completeness,
    missingCount: missingInfo?.missing_count ?? 0,
    docsCount: docs.length,
    validationRun,
    hasSnapshot: !!reviewStatus?.latest_snapshot,
    isPaid,
  });
  const next = computeNextAction(progress, app.stage, validationRun);
  const openFormAt = (fieldKey?: string | null) => {
    const step = stepForField(fieldKey);
    const qs = new URLSearchParams();
    if (step != null) qs.set('step', String(step));
    if (fieldKey) qs.set('field', fieldKey);
    const s = qs.toString();
    navigate(`/applications/${app.id}/requirements${s ? `?${s}` : ''}`);
  };

  const runNext = () => {
    if (next.live) setLiveOpen(true);
    if (next.route === 'form') openFormAt(next.field);
    else if (next.tab) setTab(next.tab);
  };

  const stepIndex = progress.steps.findIndex(s => s.key === tab);
  const currentStep = stepIndex >= 0 ? progress.steps[stepIndex] : null;
  const nextStep = stepIndex >= 0 ? progress.steps[stepIndex + 1] : null;

  return (
    <div>
      <PageHeader
        back="/services/udyam"
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: app.application_number },
        ]}
        title={customerBusiness !== 'Individual / Proprietorship' ? customerBusiness : customerName}
        subtitle={`${app.application_number} · ${app.service_name || 'Statutory filing'} · ${customerName}`}
        actions={
          <>
            <Badge variant={STAGE_VARIANT[app.stage] ?? 'neutral'} dot>{stageDisplay}</Badge>
            {app.priority && app.priority !== 'normal' && (
              <Badge variant={app.priority === 'urgent' ? 'error' : app.priority === 'high' ? 'warning' : 'neutral'}>
                {app.priority} priority
              </Badge>
            )}
            <Can permission={PERMS.APPLICATIONS_CANCEL}>
              <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setShowDelete(true)}>
                Delete
              </Button>
            </Can>
          </>
        }
      />
      <DeleteApplicationModal
        app={showDelete ? { id: app.id, application_number: app.application_number, name: customerBusiness !== 'Individual / Proprietorship' ? customerBusiness : customerName } : null}
        onClose={() => setShowDelete(false)}
        onDeleted={() => {
          setShowDelete(false);
          void syncDatabaseState();
          navigate('/applications', { replace: true });
        }}
      />

      {/* What to do now — always one instruction */}
      <div style={{ marginBottom: 16 }}>
        <NextActionCard
          tone={next.tone}
          eyebrow={next.eyebrow}
          title={next.title}
          reason={next.reason}
          actionLabel={next.actionLabel}
          onAction={runNext}
          icon={next.icon}
        />
      </div>

      {/* ONE bar: the tabs are the steps, in order */}
      <div className="tabs step-tabs" style={{ marginBottom: 20 }}>
        <button type="button" className={`tab ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
          Overview
        </button>
        {progress.steps.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className={`tab step-tab is-${s.status} ${tab === s.key ? 'active' : ''}`}
            onClick={() => setTab(s.key)}
            title={s.hint}
          >
            <span className="step-dot">
              {s.status === 'done' ? <Check size={11} strokeWidth={3} /> : s.status === 'blocked' ? <Lock size={10} /> : i + 1}
            </span>
            {s.label}
            {s.badge != null && <span className="tab-count">{s.badge}</span>}
          </button>
        ))}
        <button type="button" className={`tab ${tab === 'activity' ? 'active' : ''}`} onClick={() => setTab('activity')}>
          Activity
        </button>
      </div>

      {tab === 'overview' && (
        <>
          {app.stage === 'completed' && (
            <div style={{ marginBottom: 16 }}>
              <CertificateCard applicationId={app.id} refreshKey={app.stage} />
            </div>
          )}
          <OverviewTab
            app={app}
            progress={progress}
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
            stageDisplay={stageDisplay}
            activity={realActivity}
            onOpenTab={setTab}
          />
        </>
      )}

      {tab === 'data' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <RequirementsTab app={app} completeness={completeness} navigate={navigate} />
          {progress.missingCount > 0 && (
            <MissingInfoTab missingInfo={missingInfo} appId={app.id} navigate={navigate} />
          )}
        </div>
      )}

      {tab === 'documents' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <DocumentExtractionPanel applicationId={app.id} applicationNumber={app.application_number} onAccepted={loadApplicationData} />
        </div>
      )}

      {tab === 'validation' && (
        <ValidationTab validationRun={validationRun} isValidating={isValidating} onRunValidation={handleRunValidation} onFix={openFormAt} />
      )}

      {tab === 'payment' && (
        progress.paymentRequired ? (
          <PaymentsTab paymentStatus={app.payment_status} />
        ) : (
          <Card>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <CheckCircle2 size={28} style={{ color: 'var(--success)', flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 15, fontWeight: 600 }}>Payment skipped (development)</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Payments are switched off while the system is in development, so this step passes automatically.
                  It becomes a real step when payments are turned on.
                </div>
              </div>
            </div>
          </Card>
        )
      )}

      {tab === 'approval' && (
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
          onGo={setTab}
        />
      )}

      {tab === 'filing' && (
        <>
          <div style={{ marginBottom: 16 }}>
            <CertificateCard applicationId={app.id} refreshKey={app.stage} />
          </div>
          <WorkflowTab
            applicationId={numericApplicationId}
            isApproved={progress.approved}
            onApplicationUpdated={loadApplicationData}
            liveOpen={liveOpen}
            setLiveOpen={setLiveOpen}
          />
        </>
      )}

      {tab === 'activity' && <ActivityTab activity={realActivity} />}

      {/* Move forward: when this step is finished, offer the next one */}
      {currentStep?.status === 'done' && nextStep && (
        <div className="step-continue">
          <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
          <span><strong>{currentStep.label}</strong> is done.</span>
          <Button variant="primary" size="sm" onClick={() => setTab(nextStep.key)}>
            Next: {nextStep.label} <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </div>
  );
}

// ==================================================================== steps & progress model

type StepKey = 'data' | 'documents' | 'validation' | 'payment' | 'approval' | 'filing';
type TabKey = 'overview' | StepKey | 'activity';

const TAB_KEYS: TabKey[] = ['overview', 'data', 'documents', 'validation', 'payment', 'approval', 'filing', 'activity'];

/** Old tab names (used by links elsewhere in the app) still open the right step. */
const LEGACY_TABS: Record<string, TabKey> = {
  autofill: 'data', missing_info: 'data', requirements: 'data',
  checks: 'validation', review: 'approval', payments: 'payment',
  workflow: 'filing', workflows: 'filing',
};

function normalizeTab(raw: string | null): TabKey {
  if (!raw) return 'overview';
  if ((TAB_KEYS as string[]).includes(raw)) return raw as TabKey;
  return LEGACY_TABS[raw] ?? 'overview';
}

const STAGE_VARIANT: Record<string, 'orange' | 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
  draft: 'neutral', requirements_pending: 'warning', documents_pending: 'warning',
  validation_required: 'warning', awaiting_customer: 'info', payment_pending: 'warning',
  awaiting_review: 'info', approved: 'success', portal_filing: 'orange', automation_running: 'orange',
  awaiting_human: 'error', outcome_verification: 'warning', completed: 'success', failed: 'error', cancelled: 'neutral',
};

const APPROVED_STAGES = ['approved', 'portal_filing', 'automation_running', 'awaiting_human', 'outcome_verification', 'completed'];

type StepStatus = 'done' | 'current' | 'todo' | 'blocked';
interface Step { key: StepKey; label: string; hint: string; status: StepStatus; badge?: number }

interface Progress {
  steps: Step[];
  pct: number;
  completed: number;
  total: number;
  missingCount: number;
  docsCount: number;
  dataComplete: boolean;
  validated: boolean;
  validationErrors: number;
  validationRan: boolean;
  paymentRequired: boolean;
  paid: boolean;
  approved: boolean;
  filed: boolean;
}

function computeProgress(input: {
  stage: string;
  completeness: CompletenessInfo | null;
  missingCount: number;
  docsCount: number;
  validationRun: ValidationRun | null;
  hasSnapshot: boolean;
  isPaid: boolean;
}): Progress {
  const pct = input.completeness?.percentage ?? 0;
  const completed = input.completeness?.completed_mandatory ?? 0;
  const total = input.completeness?.total_mandatory ?? 0;
  const dataComplete = pct === 100 || !!input.completeness?.is_complete;
  const approved = APPROVED_STAGES.includes(input.stage) || input.hasSnapshot;
  const validated = input.validationRun?.is_passed === true || approved;
  const validationErrors = input.validationRun?.summary?.errors ?? 0;
  // Payment is a real step only when payment verification is switched on; in development it passes.
  const paymentRequired = ENABLE_PAYMENT_VERIFICATION;
  const paid = !paymentRequired || input.isPaid || approved;
  const filed = input.stage === 'completed';

  // Order of work. Documents are supporting evidence, so they never block the chain.
  const chain: { key: StepKey; done: boolean }[] = [
    { key: 'data', done: dataComplete },
    { key: 'validation', done: validated },
    { key: 'payment', done: paid },
    { key: 'approval', done: approved },
    { key: 'filing', done: filed },
  ];
  const currentKey = chain.find(c => !c.done)?.key;
  const status = (key: StepKey, done: boolean, blocked: boolean): StepStatus =>
    done ? 'done' : key === currentKey ? 'current' : blocked ? 'blocked' : 'todo';

  const steps: Step[] = [
    {
      key: 'data', label: 'Application Data',
      hint: total ? `${completed}/${total} required fields · ${pct}%` : `${pct}% complete`,
      status: status('data', dataComplete, false), badge: input.missingCount || undefined,
    },
    {
      key: 'documents', label: 'Documents',
      hint: input.docsCount ? `${input.docsCount} uploaded` : 'None uploaded',
      status: input.docsCount > 0 ? 'done' : 'todo',
    },
    {
      key: 'validation', label: 'Validation',
      hint: validated ? 'Passed' : input.validationRun ? `${validationErrors} error(s)` : 'Not run yet',
      status: status('validation', validated, !dataComplete),
      badge: !validated && input.validationRun ? (validationErrors || undefined) : undefined,
    },
    {
      key: 'payment', label: 'Payment',
      hint: !paymentRequired ? 'Skipped (development)' : paid ? 'Paid' : 'Waiting for payment',
      status: status('payment', paid, !validated),
    },
    {
      key: 'approval', label: 'Approval',
      hint: approved ? 'Data sealed' : 'Waiting',
      status: status('approval', approved, !validated || !paid),
    },
    {
      key: 'filing', label: 'Portal Filing',
      hint: filed ? 'Certificate issued' : approved ? 'Ready to file' : 'Locked until approved',
      status: status('filing', filed, !approved),
    },
  ];

  return {
    steps, pct, completed, total, missingCount: input.missingCount, docsCount: input.docsCount,
    dataComplete, validated, validationErrors, validationRan: !!input.validationRun,
    paymentRequired, paid, approved, filed,
  };
}

interface NextAction {
  tone: ActionTone;
  eyebrow: string;
  title: string;
  reason: string;
  actionLabel: string;
  /** Open the bot's live browser view as well. */
  live?: boolean;
  tab?: TabKey;
  route?: 'form';
  /** When opening the form: the field to jump to. */
  field?: string | null;
  icon: React.ReactNode;
}

function computeNextAction(p: Progress, stage: string, run?: ValidationRun | null): NextAction {
  // "Step N of M" counts the steps of work (documents are optional, so not counted).
  const work: StepKey[] = ['data', 'validation', ...(p.paymentRequired ? ['payment' as StepKey] : []), 'approval', 'filing'];
  const stepOf = (k: StepKey) => `Step ${work.indexOf(k) + 1} of ${work.length}`;

  if (stage === 'completed') return {
    tone: 'success', eyebrow: 'Done', title: 'Certificate issued',
    reason: 'The filing is complete. Download or share the certificate.', actionLabel: 'View certificate', tab: 'filing',
    icon: <Award size={20} />,
  };
  if (stage === 'cancelled') return {
    tone: 'danger', eyebrow: 'Closed', title: 'This application was cancelled',
    reason: 'No further action is required.', actionLabel: 'View activity', tab: 'activity', icon: <XCircle size={20} />,
  };
  if (stage === 'failed') return {
    tone: 'danger', eyebrow: 'Needs attention', title: 'Portal filing failed',
    reason: 'Open Portal Filing to see what went wrong and retry.', actionLabel: 'Investigate', tab: 'filing',
    icon: <XCircle size={20} />,
  };
  if (stage === 'awaiting_human') return {
    tone: 'danger', eyebrow: 'Waiting for you', title: 'The portal needs an OTP or captcha',
    reason: 'Filing is paused until you enter it.', actionLabel: 'Enter now', tab: 'filing', icon: <ShieldAlert size={20} />,
  };
  if (stage === 'automation_running' || stage === 'portal_filing') return {
    tone: 'waiting', eyebrow: 'In progress', title: 'Filing on the government portal',
    reason: 'You can watch it live. We will ask you if an OTP is needed.', actionLabel: 'Watch live', tab: 'filing', live: true,
    icon: <Hourglass size={20} />,
  };
  if (stage === 'outcome_verification') return {
    tone: 'action', eyebrow: 'Next step', title: 'Confirm the portal result',
    reason: 'The portal response needs a quick check before closing.', actionLabel: 'Verify outcome', tab: 'filing',
    icon: <ShieldCheck size={20} />,
  };
  if (!p.dataComplete) return {
    tone: 'action', eyebrow: stepOf('data'), title: 'Complete the application data',
    reason: p.missingCount
      ? `${p.missingCount} required field${p.missingCount === 1 ? ' is' : 's are'} still missing (${p.pct}% done).`
      : `${p.pct}% of required fields are filled.`,
    actionLabel: p.pct > 0 ? 'Continue form' : 'Start form', route: 'form', icon: <ClipboardEdit size={20} />,
  };
  if (!p.validated) return p.validationRan ? {
    tone: 'danger', eyebrow: stepOf('validation'), title: `Fix ${p.validationErrors} validation error${p.validationErrors === 1 ? '' : 's'}`,
    reason: (() => {
      const first = run?.issues.find(i => i.severity === 'error');
      return first ? `${labelForField(first.field_key)}: ${first.explanation}` : 'Correct the fields shown, then run the checks again.';
    })(),
    actionLabel: 'Fix now', route: 'form', field: run?.issues.find(i => i.severity === 'error')?.field_key ?? null,
    icon: <AlertCircle size={20} />,
  } : {
    tone: 'action', eyebrow: stepOf('validation'), title: 'Run validation checks',
    reason: p.docsCount ? 'All required data is in. Check PAN, Aadhaar, IFSC and other rules.' : 'All required data is in. Tip: upload supporting documents too.',
    actionLabel: 'Run checks', tab: 'validation', icon: <ShieldCheck size={20} />,
  };
  if (!p.paid) return {
    tone: 'action', eyebrow: stepOf('payment'), title: 'Collect the payment',
    reason: 'Checks passed. Confirm the payment to continue.', actionLabel: 'Open payment', tab: 'payment',
    icon: <Wallet size={20} />,
  };
  if (!p.approved) return {
    tone: 'action', eyebrow: stepOf('approval'), title: 'Approve and seal the data',
    reason: p.paymentRequired ? 'Checks passed and payment received. Approval freezes the data for filing.'
      : 'Checks passed (payment skipped in development). Approval freezes the data for filing.',
    actionLabel: 'Review & approve', tab: 'approval', icon: <CheckCircle2 size={20} />,
  };
  return {
    tone: 'action', eyebrow: stepOf('filing'), title: 'Start filing on the portal',
    reason: 'Data is approved. Start the bot and watch it live.', actionLabel: 'Open Portal Filing', tab: 'filing',
    icon: <Play size={20} />,
  };
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div className="fact-label">{label}</div>
      <div className="fact-value">{value}</div>
    </div>
  );
}

function OverviewTab({
  app,
  progress,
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
  stageDisplay,
  activity,
  onOpenTab,
}: any) {
  const p: Progress = progress;
  const rows: { label: string; value: string; ok: boolean; tab: TabKey; icon: React.ReactNode }[] = [
    { label: 'Application data', value: `${p.pct}% · ${p.completed}/${p.total} required fields`, ok: p.dataComplete, tab: 'data', icon: <ClipboardEdit size={16} /> },
    { label: 'Documents', value: p.docsCount ? `${p.docsCount} uploaded` : 'None uploaded yet', ok: p.docsCount > 0, tab: 'documents', icon: <Upload size={16} /> },
    {
      label: 'Validation', value: p.validated ? 'Passed' : p.validationRan ? `${p.validationErrors} blocking error(s)` : 'Not run yet',
      ok: p.validated, tab: 'validation', icon: <ShieldCheck size={16} />,
    },
    { label: 'Payment', value: !p.paymentRequired ? 'Skipped (development)' : p.paid ? 'Paid' : 'Waiting for payment', ok: p.paid, tab: 'payment', icon: <Wallet size={16} /> },
    { label: 'Approval', value: p.approved ? 'Approved & sealed' : 'Waiting', ok: p.approved, tab: 'approval', icon: <CheckCircle2 size={16} /> },
    { label: 'Portal filing', value: p.filed ? 'Certificate issued' : p.approved ? 'Ready to start' : 'Locked until approval', ok: p.filed, tab: 'filing', icon: <Workflow size={16} /> },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Section title="Progress" description="Click a row to open it.">
          {rows.map(r => (
            <button
              key={r.label}
              type="button"
              className="check-row"
              onClick={() => onOpenTab(r.tab)}
              style={{ width: '100%', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', cursor: 'pointer', textAlign: 'left', font: 'inherit' }}
            >
              <span style={{ color: r.ok ? 'var(--success)' : 'var(--text-muted)', display: 'flex' }}>
                {r.ok ? <CheckCircle2 size={16} /> : r.icon}
              </span>
              <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{r.label}</span>
              <span style={{ fontSize: 13, color: r.ok ? 'var(--success)' : 'var(--text-secondary)' }}>{r.value}</span>
              <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
            </button>
          ))}
        </Section>

        <Section title="Application details">
          <div className="ws-section-body facts">
            <Fact label="Application no." value={app.application_number} />
            <Fact label="Service" value={app.service_name || 'Statutory filing'} />
            <Fact label="Stage" value={stageDisplay} />
            <Fact label="Source" value={app.source_channel || 'Direct'} />
            <Fact label="Collection" value={collectionMethodDisplay} />
            <Fact label="Created" value={app.created_at ? new Date(app.created_at).toLocaleDateString() : '—'} />
          </div>
        </Section>

        <Section
          title="Recent activity"
          actions={activity.length > 3 ? <Button variant="ghost" size="sm" onClick={() => onOpenTab('activity')}>View all</Button> : undefined}
        >
          <div className="ws-section-body" style={{ paddingTop: 4, paddingBottom: 4 }}>
            {activity.slice(-3).reverse().map((ev: any) => (
              <div key={ev.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ marginTop: 2 }}>{ev.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{ev.action}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{ev.detail}</div>
                </div>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{ev.time}</span>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Section title="Customer">
          <div className="ws-section-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Fact label="Name" value={customerName} />
            <Fact label="Business" value={customerBusiness} />
            <Fact label="Phone" value={customerPhone} />
            <Fact label="Email" value={customerEmail} />
            <Fact label="City" value={customerCity} />
          </div>
        </Section>

        <Section title="Assigned officer">
          <div className="ws-section-body" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar initials={employeeInitials} size={36} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{employeeName}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {employeeRole}{employeeEmail ? ` · ${employeeEmail}` : ''}
              </div>
            </div>
          </div>
        </Section>
      </div>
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

  const open = (step?: number) =>
    navigate(`/applications/${app.id}/requirements${step != null ? `?step=${step}` : ''}`);

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 16 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Application form</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            All the details filed on the portal, including NIC activity codes (section 6).
          </p>
        </div>
        <Button variant="primary" onClick={() => open()}>
          {pct === 100 ? 'Review form' : pct > 0 ? 'Continue form' : 'Start form'} <ArrowRight size={16} />
        </Button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <div style={{ flex: 1 }}>
          <ProgressBar value={pct} />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{pct}%</span>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
        {total > 0
          ? `${completed} of ${total} required fields filled.`
          : pct === 100 ? 'All required fields are filled.' : 'Open the form to fill the required fields.'}
      </div>

      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>Go to a section</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {wizardSteps.map((s, i) => (
          <button key={s.id} type="button" className="msd-chip" onClick={() => open(i)}>
            <span>{i + 1}</span>{s.label}
          </button>
        ))}
      </div>
    </Card>
  );
}

function ValidationTab({
  validationRun,
  isValidating,
  onRunValidation,
  onFix,
}: {
  validationRun: ValidationRun | null;
  isValidating: boolean;
  onRunValidation: () => void;
  onFix: (fieldKey?: string | null) => void;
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
                        {iss.field_key ? `${labelForField(iss.field_key)}: ` : ''}{iss.explanation}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                        {stepForField(iss.field_key) != null ? `In form section ${stepForField(iss.field_key)! + 1}: ${wizardSteps[stepForField(iss.field_key)!].label}` : `Code: ${iss.issue_code}`}
                      </div>
                    </div>
                    <Badge variant={iss.severity === 'error' ? 'error' : 'warning'} size="sm">
                      {iss.severity === 'error' ? 'Must fix' : 'Check'}
                    </Badge>
                    <Button variant={iss.severity === 'error' ? 'primary' : 'secondary'} size="sm" onClick={() => onFix(iss.field_key)}>
                      Fix <ArrowRight size={14} />
                    </Button>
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
  onGo,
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
  onGo: (tab: string) => void;
}) {
  const isComplete = (completeness?.percentage ?? 0) === 100;
  const isValidationPassed = validationRun?.is_passed === true;
  const mayApprove = hasPermission(PERMS.APPLICATIONS_APPROVE); // reviewers only: the preparer cannot approve their own data
  const canApprove = mayApprove && isComplete && isValidationPassed && app.stage !== 'approved' && app.stage !== 'completed';
  const latestSnapshot = reviewStatus?.latest_snapshot;
  const totalReq = completeness?.total_mandatory ?? 0;
  const doneReq = completeness?.completed_mandatory ?? 0;
  const errors = validationRun?.summary?.errors || 0;

  const checks = [
    {
      label: 'Application data filled',
      done: isComplete,
      detail: totalReq > 0 ? `${doneReq} of ${totalReq} required fields filled` : isComplete ? 'All required fields are filled' : 'Some required fields are empty',
      tab: 'data',
    },
    {
      label: 'Validation passed',
      done: isValidationPassed,
      detail: !validationRun ? 'Not run yet' : isValidationPassed ? 'No errors found' : `${errors} error${errors === 1 ? '' : 's'} to fix`,
      tab: 'validation',
    },
    ...(ENABLE_PAYMENT_VERIFICATION ? [{
      label: 'Payment received',
      done: isPaid,
      detail: isPaid ? 'Fee paid' : `Payment status: ${app.payment_status}`,
      tab: 'payment',
    }] : []),
  ];
  const pending = checks.filter(c => !c.done);
  const ok = approvalFeedback?.startsWith('Approved');

  return (
    <div className="apv">
      {latestSnapshot && (
        <div className="apv-done">
          <span className="apv-done-icon"><ShieldCheck size={22} /></span>
          <div className="apv-done-text">
            <strong>Approved — the data is locked for filing</strong>
            <span>
              Approved on {new Date(latestSnapshot.approved_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          <Button variant="primary" size="sm" onClick={() => onGo('filing')}>
            Go to Portal Filing <ArrowRight size={14} />
          </Button>
        </div>
      )}

      <Card pad={false}>
        <div className="apv-head">
          <h3>{latestSnapshot ? 'Approval checks' : 'Before you approve'}</h3>
          <p>Approving locks the application data, so the bot files exactly what you checked.</p>
        </div>

        {checks.map(c => (
          <div key={c.label} className={`apv-row ${c.done ? 'is-done' : ''}`}>
            <span className="apv-row-icon">{c.done ? <CheckCircle2 size={18} /> : <Clock size={18} />}</span>
            <div className="apv-row-text">
              <strong>{c.label}</strong>
              <span>{c.detail}</span>
            </div>
            {c.done ? (
              <Badge variant="success" size="sm">Done</Badge>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => onGo(c.tab)}>Open <ArrowRight size={13} /></Button>
            )}
          </div>
        ))}

        <div className="apv-foot">
          <div className="apv-foot-text">
            {approvalFeedback ? (
              <span className={ok ? 'apv-ok' : 'apv-err'}>{approvalFeedback}</span>
            ) : !mayApprove ? (
              <span>
                <Lock size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Only a reviewer (Review Officer, Ops Lead or Admin) can approve. Finish the checks, then ask a reviewer to approve.
              </span>
            ) : pending.length > 0 ? (
              <span>Finish {pending.map(c => c.label.toLowerCase()).join(' and ')} first.</span>
            ) : latestSnapshot ? (
              <span>Changed the data after approving? Approve again.</span>
            ) : (
              <span className="apv-ok">Everything is ready. You can approve now.</span>
            )}
          </div>
          <Button variant="primary" disabled={!canApprove || isApproving} onClick={onApprove} icon={<ShieldCheck size={15} />}
            title={mayApprove ? undefined : 'Only reviewers can approve'}>
            {isApproving ? 'Approving…' : latestSnapshot ? 'Approve again' : 'Approve application'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

function WorkflowTab({
  applicationId,
  isApproved,
  onApplicationUpdated,
  liveOpen,
  setLiveOpen,
}: {
  liveOpen: boolean;
  setLiveOpen: (open: boolean) => void;
  applicationId?: number;
  isApproved: boolean;
  onApplicationUpdated: () => void;
}) {
  const [runs, setRuns] = useState<WorkflowRunOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [resuming, setResuming] = useState(false);
  const [openingManual, setOpeningManual] = useState(false);
  const [terminating, setTerminating] = useState(false);
  // Official Udyam portal only (mock/demo portals removed 2026-12-03).
  const mode = 'live' as const;
  const [otpInput, setOtpInput] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [resolving, setResolving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
  // Persistent filing browser for THIS application (automated run, manual takeover or manual launch).
  const { session: browserSession, refresh: refreshBrowserSession } = useBrowserSession({ applicationId }, { enabled: !!applicationId });
  const browserOpen = !!browserSession?.active || !!browserSession?.pending;
  const manualControl = isManualControl(browserSession, activeRun);
  const sessionRun = browserSession?.run_id ? runs.find(r => r.id === browserSession.run_id) ?? null : null;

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
      const key = newIdempotencyKey();
      const started = await launchWithBrowserGuard(forceReplace =>
        workflowService.startWorkflow(applicationId, mode, key, { forceReplace }));
      if (!started) return;
      await fetchRuns();
      refreshBrowserSession();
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
      // Stop Playwright now but keep Chromium on the current portal screen (manual takeover).
      await workflowService.cancelRun(activeRun.id, { keepBrowser: true });
      await fetchRuns();
      await refreshBrowserSession();
      setLiveOpen(true);
      onApplicationUpdated();
    } catch (err: any) {
      setError(err?.message || 'Failed to cancel automation');
    } finally {
      setCancelling(false);
    }
  };

  const handleOpenPortalManually = async () => {
    if (!applicationId) return;
    setOpeningManual(true);
    setError(null);
    try {
      const s = await openManualWithGuard(applicationId);
      if (!s) return;
      await refreshBrowserSession();
      setLiveOpen(true);
    } catch (err: any) {
      setError(err?.message || 'Failed to open the portal');
    } finally {
      setOpeningManual(false);
    }
  };

  /** Stop Playwright AND close the portal browser: no manual takeover afterwards. */
  const handleTerminateAutomation = async () => {
    if (!applicationId) return;
    if (!window.confirm('Completely close automation? The robot stops and the portal browser closes. You will NOT be able to continue this filing manually.')) return;
    setTerminating(true);
    setError(null);
    try {
      await workflowService.terminateAutomation({ applicationId });
      setLiveOpen(false);
      await fetchRuns();
      await refreshBrowserSession();
      onApplicationUpdated();
    } catch (err: any) {
      setError(err?.message || 'Failed to close the automation');
    } finally {
      setTerminating(false);
    }
  };

  const handleManualChanged = async () => {
    await fetchRuns();
    await refreshBrowserSession();
    onApplicationUpdated();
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
    aadhaar_verification: 'Aadhaar verification',
    pan_and_org_verification: 'PAN & organisation check',
    statutory_form_filing: 'Filling the Udyam form',
    final_submission_checkpoint: 'Final submit (OTP & captcha)',
    urn_certificate_generation: 'Getting the Udyam number',
    certificate_download: 'Downloading the certificate',
    completed_manually: 'Completed manually on the portal',
  };
  const stepLabel = (name?: string) => (name ? stepLabels[name] || name.replace(/_/g, ' ') : '');

  const RUN_STATUS: Record<string, { label: string; variant: 'success' | 'warning' | 'error' | 'info' | 'neutral' }> = {
    queued: { label: 'Waiting to start', variant: 'info' },
    running: { label: 'Running', variant: 'info' },
    waiting_human: { label: 'Needs your input', variant: 'warning' },
    completed: { label: 'Filed', variant: 'success' },
    failed: { label: 'Failed', variant: 'error' },
    cancelled: { label: 'Cancelled', variant: 'neutral' },
  };
  const runStatus = (s: string) => RUN_STATUS[s] ?? { label: s.replace(/_/g, ' '), variant: 'neutral' as const };

  const STEP_STATUS: Record<string, string> = {
    completed: 'Done', running: 'Running…', waiting_human: 'Needs your input', failed: 'Failed',
    pending: 'Not started', cancelled: 'Cancelled', skipped: 'Skipped',
  };

  const fmt = (d?: string | null) =>
    d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';

  /** Pull the error out of a run and explain it in plain words. */
  const runError = (r: WorkflowRunOut) => {
    const failedStep = r.steps?.find(s => s.status === 'failed');
    const se = failedStep?.error_details || {};
    const raw: string = String(r.error_details?.error || se.error || se.message || '').trim();
    return { failedStep, raw, ...friendlyError(raw, failedStep?.step_name) };
  };

  const [copied, setCopied] = useState<number | null>(null);
  const copyError = (r: WorkflowRunOut) => {
    const e = runError(r);
    const text = `Application #${applicationId} · attempt ${r.run_reference}\nStopped at: ${stepLabel(e.failedStep?.step_name) || '—'}\n\n${e.raw || 'No message'}`;
    navigator.clipboard?.writeText(text).then(() => { setCopied(r.id); setTimeout(() => setCopied(null), 2000); });
  };

  const ErrorDropdown = ({ r, label = 'See what went wrong' }: { r: WorkflowRunOut; label?: string }) => {
    const e = runError(r);
    return (
      <details className="pf-details">
        <summary>{label}</summary>
        <div className="pf-explain">
          {e.failedStep && (
            <div className="pf-explain-row"><span>Where it stopped</span><strong>{stepLabel(e.failedStep.step_name)}</strong></div>
          )}
          <div className="pf-explain-row"><span>What happened</span><strong>{e.explain}</strong></div>
          <div className="pf-explain-row"><span>What to do</span><strong>{e.fix}</strong></div>
        </div>
        <button type="button" className="pf-copy" onClick={() => copyError(r)}>
          {copied === r.id ? '✓ Copied — paste it to your support team' : 'Copy error for support team'}
        </button>
      </details>
    );
  };

  const failed = activeRun?.status === 'failed';
  const urn =
    activeRun?.steps?.find(s => s.step_name === 'urn_certificate_generation')?.output_payload?.certificate_number ||
    activeRun?.steps?.find(s => s.step_order === 5)?.output_payload?.certificate_number ||
    (activeRun?.error_details as any)?.certificate_number;

  return (
    <div className="pf">
      {/* Start / control */}
      <Card>
        <div className="pf-head">
          <div className="pf-head-text">
            <h3><Workflow size={18} /> File on the Udyam portal</h3>
            <p>The bot fills the form on udyamregistration.gov.in. Keep the applicant reachable — an Aadhaar OTP is needed.</p>
          </div>
          <div className="pf-head-actions">
            {(isExecuting || browserOpen) && (
              <Button variant={liveOpen ? 'primary' : 'secondary'} size="sm" icon={<MonitorPlay size={14} />} onClick={() => setLiveOpen(!liveOpen)}>
                {liveOpen ? 'Hide live view' : manualControl ? 'Open live view' : 'Watch live'}
              </Button>
            )}
            {(isExecuting || browserOpen) && hasAll([PERMS.WORKFLOWS_CANCEL]) && (
              <Button variant="danger" size="sm" icon={<Power size={14} className={terminating ? 'spin' : ''} />}
                disabled={terminating} onClick={handleTerminateAutomation}
                title="Stop the robot and close the portal browser (no manual filling afterwards)">
                {terminating ? 'Closing…' : 'Completely Close Automation'}
              </Button>
            )}
            {isExecuting && hasAll([PERMS.WORKFLOWS_CANCEL]) && (
              <Button variant="secondary" size="sm" icon={cancelling ? <RotateCw size={14} className="spin" /> : <X size={14} />}
                disabled={cancelling} onClick={handleCancelWorkflow}
                title="Stops the robot immediately; the portal stays open so you can finish by hand">
                {cancelling ? 'Stopping…' : 'Stop Automation (Keep Browser Open)'}
              </Button>
            )}
            {!isExecuting && !manualControl && hasAll([PERMS.WORKFLOWS_EXECUTE, PERMS.WORKFLOWS_EXECUTE_LIVE]) && (
              <Button variant="secondary" size="sm" icon={<Globe size={14} className={openingManual ? 'spin' : ''} />}
                disabled={starting || resuming || openingManual} onClick={handleOpenPortalManually}
                title="Open udyamregistration.gov.in in the filing browser without running the robot">
                {openingManual ? 'Opening…' : 'Open Portal Manually'}
              </Button>
            )}
            {!isExecuting && mode === 'live' && hasAll([PERMS.WORKFLOWS_RESUME, PERMS.WORKFLOWS_EXECUTE_LIVE]) && (
              <Button variant="secondary" size="sm" icon={<RotateCw size={14} className={resuming ? 'spin' : ''} />}
                disabled={starting || resuming || !isApproved} onClick={handleResumeWorkflow}
                title="Use this when Aadhaar and PAN were already verified in the open portal window">
                {resuming ? 'Continuing…' : 'Continue from PAN step'}
              </Button>
            )}
            <Button variant="primary" size="sm"
              icon={isExecuting ? <RotateCw size={14} className="spin" /> : <Play size={14} />}
              disabled={isExecuting || starting || resuming || !isApproved || !canStartMode}
              onClick={handleStartWorkflow}>
              {starting ? 'Starting…' : isExecuting ? 'Filing in progress' : failed ? 'Try again' : activeRun?.status === 'completed' ? 'File again' : 'Start Automated Filing'}
            </Button>
          </div>
        </div>

        {!isApproved && (
          <div className="pf-note"><Lock size={14} /> Approve the application first. Filing unlocks after approval.</div>
        )}
        {error && <div className="pf-alert"><AlertCircle size={15} /> {error}</div>}
        {browserSession?.pending && (
          <div className="pf-note"><RotateCw size={14} className="spin" /> Opening the Udyam portal in the filing browser…</div>
        )}
        {manualControl && browserSession && (
          <ManualControlBar session={browserSession} run={sessionRun} onChanged={handleManualChanged} />
        )}
      </Card>

      {liveOpen && (
        <LiveViewPanel onClose={() => setLiveOpen(false)} running={isExecuting && !manualControl}
          interactive={manualControl} session={browserSession} />
      )}

      {!activeRun && !loading && isApproved && (
        <div className="pf-empty">No filing yet. Press <strong>Start Automated Filing</strong> when the applicant is ready to share the OTP.</div>
      )}

      {/* Latest attempt */}
      {activeRun && (
        <Card pad={false} className={`pf-run tone-${activeRun.status}`}>
          <div className="pf-run-head">
            <div>
              <div className="pf-run-title">
                Latest attempt <Badge size="sm" variant={runStatus(activeRun.status).variant}>{runStatus(activeRun.status).label}</Badge>
              </div>
              <div className="pf-run-meta">
                Started {fmt(activeRun.started_at)}
                {activeRun.completed_at ? ` · Ended ${fmt(activeRun.completed_at)}` : ''}
              </div>
            </div>
          </div>

          <div className="pf-run-body">
            {failed && (() => {
              const e = runError(activeRun);
              return (
                <div className="pf-error">
                  <div className="pf-error-top">
                    <AlertCircle size={18} />
                    <div>
                      <strong>{e.title}</strong>
                      <p>{e.fix}</p>
                    </div>
                  </div>
                  <ErrorDropdown r={activeRun} />
                </div>
              );
            })()}

          {/* Human Checkpoint Box if waiting */}
          {pendingCheckpoint && (
            <div className="pf-checkpoint">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <ShieldAlert size={20} style={{ color: 'var(--warning)' }} />
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#92400e' }}>
                  {pendingCheckpoint.checkpoint_type === 'otp'
                    ? 'Enter the Aadhaar OTP'
                    : 'Final submit — enter captcha and OTP'}
                </h3>
              </div>
              <p style={{ fontSize: 13, color: '#78350f', marginBottom: 12 }}>
                {pendingCheckpoint.instructions}
              </p>
              <button type="button" className="pf-live-link" onClick={() => setLiveOpen(true)}>
                <MonitorPlay size={14} /> See the portal live
              </button>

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
                    <span>What the portal shows now</span>
                    <span style={{ fontSize: 11, fontWeight: 400, color: '#b45309' }}>
                      Screenshot from the portal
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

            {/* Steps */}
            <ol className="pf-steps">
              {activeRun.steps.map(step => {
                const st = step.status;
                return (
                  <li key={step.id} className={`pf-step is-${st}`}>
                    <span className="pf-step-icon">
                      {st === 'completed' ? <CheckCircle2 size={17} />
                        : st === 'running' ? <RotateCw size={17} className="spin" />
                        : st === 'waiting_human' ? <ShieldAlert size={17} />
                        : st === 'failed' ? <XCircle size={17} />
                        : <Clock size={17} />}
                    </span>
                    <span className="pf-step-label">{stepLabel(step.step_name)}</span>
                    <span className="pf-step-status">{STEP_STATUS[st] ?? st}</span>
                  </li>
                );
              })}
            </ol>

            {activeRun.status === 'completed' && (
              <div className="pf-success">
                <Award size={22} />
                <div>
                  <strong>Filed successfully</strong>
                  <span>Udyam Registration Number</span>
                </div>
                <span className="pf-urn">{urn || '—'}</span>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Older attempts */}
      {runs.length > 1 && (
        <details className="pf-block">
          <summary>Previous attempts ({runs.length - 1})</summary>
          <div className="pf-history">
            {runs.slice(1).map(r => (
              <div key={r.id} className="pf-history-row">
                <div className="pf-history-top">
                  <span className="pf-history-when">{fmt(r.started_at)}</span>
                  <Badge size="sm" variant={runStatus(r.status).variant}>{runStatus(r.status).label}</Badge>
                  {r.status === 'failed' && <span className="pf-history-time">{runError(r).title}</span>}
                </div>
                {r.status === 'failed' && <ErrorDropdown r={r} label="See error" />}
              </div>
            ))}
          </div>
        </details>
      )}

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

/** Turn a raw bot/portal error into words a non-technical person can act on. */
function friendlyError(raw: string, _step?: string): { title: string; explain: string; fix: string } {
  // Match on the error text only. (The step name must not decide it: a crash during the
  // "Aadhaar verification" step is not an Aadhaar problem.)
  const s = raw.toLowerCase();
  const m = (re: RegExp) => re.test(s);
  if (m(/xserver|xvfb|headed browser|browsertype\.launch|executable doesn't exist|browser has been closed/))
    return { title: 'The filing robot could not start', explain: 'This is a problem on our side, not with the application data. The robot’s browser did not open.', fix: 'Press Try again. If it fails again, send the error to your support team — they need to restart the backend.' };
  if (m(/aadhaar validation\/authentication|aadhaar has not been validated|enrolment centre/))
    return { title: 'UIDAI did not accept the Aadhaar details', explain: 'The government Aadhaar service (UIDAI) rejected the Aadhaar number together with the name entered. This comes from the government, not from our checks.', fix: 'Make sure the name in Application Data is spelt exactly as printed on the Aadhaar card (same spelling, initials and order). Also check the Aadhaar is not locked, and the applicant’s mobile is linked to it. Then try again.' };
  if (m(/cancel/)) return { title: 'Filing was stopped', explain: 'Someone stopped this filing before it finished.', fix: 'Press Try again when you are ready.' };
  if (m(/otp/) && m(/invalid|wrong|incorrect|expired|mismatch|not match/)) return { title: 'The OTP was wrong or expired', explain: 'The government portal did not accept the OTP.', fix: 'Press Try again and enter the new OTP as soon as the applicant receives it.' };
  if (m(/otp/) && m(/timeout|timed out|not (entered|received)|waited/)) return { title: 'The OTP was not entered in time', explain: 'The OTP was not entered before the portal timed out.', fix: 'Keep the applicant on the phone, press Try again and enter the OTP quickly.' };
  if (m(/captcha/)) return { title: 'Captcha was not accepted', explain: 'The security characters were typed wrongly or expired.', fix: 'Press Try again and type the captcha exactly as shown.' };
  if (m(/already registered|already exist|duplicate|udyam.*exist/)) return { title: 'Business may already be registered', explain: 'The portal says this Aadhaar or PAN already has a Udyam registration.', fix: 'Check with the applicant whether they already have a Udyam number.' };
  if (m(/aadhaar|aadhar|uidai/)) return { title: 'Aadhaar check failed', explain: 'The portal could not verify the Aadhaar number or name.', fix: 'Check the Aadhaar number and name exactly as on the Aadhaar card in Application Data, then try again.' };
  if (m(/\bpan\b|cbdt|pan_/)) return { title: 'PAN details did not match', explain: 'The PAN, name or date did not match the Income Tax records.', fix: 'Check the PAN, name and date of birth / incorporation in Application Data, then try again.' };
  if (m(/ifsc|bank|account/)) return { title: 'Bank details were not accepted', explain: 'The bank account number or IFSC was not accepted.', fix: 'Check the bank details in Application Data, then try again.' };
  if (m(/nic|activity/)) return { title: 'Business activity was not accepted', explain: 'The business activity (NIC code) could not be selected on the portal.', fix: 'Check the business activity section in Application Data, then try again.' };
  if (m(/mobile|email/)) return { title: 'Contact details were not accepted', explain: 'The mobile number or email was not accepted.', fix: 'Check the contact details in Application Data, then try again.' };
  if (m(/pincode|pin code|district|state|address/)) return { title: 'Address was not accepted', explain: 'Part of the address (PIN code, district or state) did not match the portal list.', fix: 'Check the address in Application Data, then try again.' };
  if (m(/timeout|timed out|net::|err_|connection|503|502|504|unavailable|not responding|navigation|dns|refused/)) return { title: 'Government website was not responding', explain: 'The Udyam website was slow or down at that moment.', fix: 'Wait a few minutes, then press Try again.' };
  if (m(/browser|playwright|chromium|target closed|page closed|crash|context|selector|locator|element/)) return { title: 'The filing bot stopped unexpectedly', explain: 'The portal page changed or did not load as expected.', fix: 'Press Try again. If it fails again, copy the error and send it to your support team.' };
  return { title: 'The portal did not accept the filing', explain: 'The government portal stopped the filing.', fix: 'Check the application data and press Try again. If it keeps failing, send the error to your support team.' };
}
