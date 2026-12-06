import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Save,
  FileText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Plus,
  Trash2,
  Search,
  Send,
  Check,
} from 'lucide-react';
import { STATE_NAMES, getDistricts } from '../../../data/indiaStates';
import {
  divisionsForType,
  classesFor,
  subclassesFor,
  searchNic,
  findNic,
  type NicActivity,
  type NicActivityType,
} from '../../../data/nicCodes';
import { Button, Card, Field, Badge, ProgressBar } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ClientLinkPanel } from '../components/ClientLinkPanel';
import { FieldIssuesContext } from '../../../components/forms/Field';
import { useQuery } from '@tanstack/react-query';
import { FieldSourceContext, type FieldSourceInfo } from '../../../components/forms/FieldSourceContext';
import { autofillService, docTypeLabel, pct as pctLabel } from '../../../services/api/autofill.service';
import { DocumentBoxViewer } from '../components/DocumentBoxViewer';
import { stepForField, labelForField } from '../../msme/constants/udyamFields';
import { applicationsApi, type BackendApplication } from '../../../services/api/applications.service';
import { crmApi, type BackendCustomer } from '../../../services/api/crm.service';
import { hasPermission, PERMS } from '../../../services/api/permissions';
import { TaxlaApiError } from '../../../services/api/types';
import {
  requirementsApi,
  type CompletenessInfo,
  type ValidationRun,
  type RequirementDefinition,
} from '../../../services/api/requirements.service';

export const wizardSteps = [
  { id: 'business', label: 'Business Identity', description: 'Enterprise name, registration type, PAN and official email' },
  { id: 'person', label: 'Authorised Person', description: 'Applicant legal identity, gender, social category and Aadhaar' },
  { id: 'contact', label: 'Contact Details', description: 'Primary mobile number and communication addresses' },
  { id: 'address', label: 'Address & Plants', description: 'Official address (Udyam Q14), District Industries Centre, and plant/unit locations (Q15)' },
  { id: 'bank', label: 'Bank Information', description: 'Bank name, IFS code and account number (Udyam Q18)' },
  { id: 'activity', label: 'Activity & NIC Codes', description: 'Major activity (Q19) and one or more NIC 2/4/5-digit activity codes (Q20)' },
  { id: 'enterprise', label: 'Enterprise Information', description: 'Status of enterprise, ITR/GSTIN, investment, turnover, employees, previous registration (Q16-Q21)' },
  { id: 'declarations', label: 'Declarations', description: 'Child labour declaration, portal registration interests (Q22–Q27) and self-attestation' },
  { id: 'review', label: 'Review & Submit', description: 'Comprehensive statutory review and pre-submission verification' },
];

export const DEFAULT_FIELD_VALUES: Record<string, any> = {
  organization_type: 'Proprietorship',
  gender: 'Male',
  social_category: 'General',
  divyang: 'No',
  business_activity: 'Services',
  commencement_status: 'Yes',
  previous_uam_type: 'N/A',
  // 4.2 / 4.3: the selects display "No" when empty, so the stored value must match what is shown
  // (otherwise the field looks answered but stays "missing").
  itr_filed: 'No',
  gstin_status: 'No',
  emp_others: '0',
  gem_interest: 'No',
  treds_interest: 'No',
  ncs_interest: 'No',
  nsic_interest: 'No',
  skillindia_interest: 'No',
};

/** Coerce a stored requirement value into an array (JSON fields may arrive as strings). */
function asArray<T = any>(v: unknown): T[] {
  if (Array.isArray(v)) return v as T[];
  if (typeof v === 'string' && v.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

/** One plant / unit location (Udyam Q15). */
interface PlantUnit {
  name: string;
  flat: string;
  premises: string;
  village: string;
  block: string;
  road: string;
  city: string;
  pincode: string;
  state: string;
  district: string;
}

const EMPTY_UNIT: PlantUnit = {
  name: '', flat: '', premises: '', village: '', block: '', road: '', city: '', pincode: '', state: '', district: '',
};

export function RequirementsWizard() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const stepParam = searchParams.get('step');
  const initialStep = stepParam !== null && !isNaN(Number(stepParam))
    ? Math.min(Math.max(0, parseInt(stepParam, 10)), wizardSteps.length - 1)
    : 0;
  const [step, setStep] = useState(initialStep);

  useEffect(() => {
    const p = searchParams.get('step');
    if (p !== null && !isNaN(Number(p))) {
      const s = Math.min(Math.max(0, parseInt(p, 10)), wizardSteps.length - 1);
      setStep(s);
    }
  }, [searchParams]);

  const numericApplicationId = applicationId ? Number(applicationId) : NaN;

  const [app, setApp] = useState<BackendApplication | null>(null);
  const [customer, setCustomer] = useState<BackendCustomer | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  // What the server holds (no UI defaults) + its revisions: saves send only real changes, and the
  // server refuses a field that changed elsewhere since it was loaded (no silent lost updates).
  const [baseline, setBaseline] = useState<Record<string, any>>({});
  const [revisions, setRevisions] = useState<Record<string, number>>({});
  const [completeness, setCompleteness] = useState<CompletenessInfo | null>(null);
  const [validationRun, setValidationRun] = useState<ValidationRun | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // "From document" badges - display only (provenance of values filled from documents).
  const sourcesQ = useQuery({
    queryKey: ['field-sources', numericApplicationId, saveMessage],
    queryFn: () => autofillService.sources(numericApplicationId),
    enabled: Number.isFinite(numericApplicationId),
  });
  const [srcViewer, setSrcViewer] = useState<{ docId: number; title: string; key: string } | null>(null);
  const srcViewerQ = useQuery({
    queryKey: ['extraction', srcViewer?.docId],
    queryFn: () => autofillService.extraction(srcViewer!.docId),
    enabled: srcViewer != null,
  });
  const [loadError, setLoadError] = useState<string | null>(null);
  const [definitions, setDefinitions] = useState<RequirementDefinition[]>([]);
  const [showClientLink, setShowClientLink] = useState(false);

  const loadData = useCallback(async (keepEdits?: Record<string, any>) => {
    if (!numericApplicationId || isNaN(numericApplicationId)) {
      setLoadError('Invalid application ID');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    try {
      // 1. Fetch Application
      const appData = await applicationsApi.getApplicationById(numericApplicationId);
      setApp(appData);

      // 2. Fetch Customer
      if (appData.customer_id) {
        try {
          const customers = await crmApi.getCustomers();
          const found = customers.find(c => c.id === appData.customer_id);
          if (found) setCustomer(found);
        } catch (e) {
          console.warn('Customer load failed', e);
        }
      }

      // 3. Fetch Requirements and Field Values
      // Editors see real values (audited reveal); others get masked Aadhaar/PAN/bank values.
      const reqData = await requirementsApi.getRequirements(numericApplicationId, { reveal: hasPermission(PERMS.APPLICATIONS_UPDATE) });
      const incoming = reqData.values || {};
      setBaseline(incoming);
      setRevisions(reqData.revisions || {});
      const mergedValues: Record<string, any> = {
        ...DEFAULT_FIELD_VALUES,
        ...incoming,
        ...(keepEdits || {}), // the user's own unsaved edits survive a reload after a stale save
      };
      setValues(mergedValues);
      setCompleteness(reqData.completeness || null);
      setDefinitions(Array.isArray(reqData.definitions) ? reqData.definitions : []);

      // 4. Fetch Latest Validation
      try {
        const valData = await requirementsApi.getLatestValidation(numericApplicationId);
        if (valData) setValidationRun(valData);
      } catch (e) {
        console.warn('Validation load failed', e);
      }
    } catch (err: any) {
      console.error('Failed to load requirement wizard data:', err);
      setLoadError(err?.message || 'Failed to load application data');
    } finally {
      setIsLoading(false);
    }
  }, [numericApplicationId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const sameValue = (a: any, b: any) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

  const updateField = (key: string, val: any) => {
    setValues(prev => ({ ...prev, [key]: val }));
  };

  const handleSaveDraft = async () => {
    if (!app) return;
    setIsSaving(true);
    setSaveMessage(null);
    // Send only what this user changed (UI defaults that are not stored yet count as changes), so an
    // old tab can never write its stale copy of other fields over newer values.
    const all = { ...DEFAULT_FIELD_VALUES, ...values };
    const changed: Record<string, any> = {};
    Object.entries(all).forEach(([k, v]) => { if (!sameValue(v, baseline[k])) changed[k] = v; });
    try {
      if (Object.keys(changed).length === 0) {
        setSaveMessage('Draft saved successfully to statutory database.');
        setTimeout(() => setSaveMessage(null), 3500);
        return 'unchanged' as const;
      }
      const res = await requirementsApi.saveRequirements(app.id, changed, revisions);
      setBaseline(res.values || {});
      setRevisions(res.revisions || {});
      setValues({
        ...DEFAULT_FIELD_VALUES,
        ...res.values,
      });
      setCompleteness(res.completeness);
      setSaveMessage('Draft saved successfully to statutory database.');
      setTimeout(() => setSaveMessage(null), 3500);
      return res;
    } catch (err: any) {
      if (err instanceof TaxlaApiError && err.statusCode === 409 && err.code === 'stale') {
        const fields: string[] = Array.isArray((err.details as any)?.fields) ? (err.details as any).fields : [];
        const keep: Record<string, any> = {};
        Object.entries(changed).forEach(([k, v]) => { if (!fields.includes(k)) keep[k] = v; });
        await loadData(keep);
        setSaveMessage(`Failed to save: ${fields.map(f => labelForField(f)).join(', ') || 'some fields'} changed elsewhere `
          + 'since you opened this form (for example filled from documents). The latest values are loaded and your other '
          + 'edits are kept - check them and save again.');
        return 'stale' as const;
      }
      console.error('Save failed:', err);
      setSaveMessage('Failed to save draft. Please retry.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleNextStep = async () => {
    if ((await handleSaveDraft()) === 'stale') return;
    if (step < wizardSteps.length - 1) {
      setStep(step + 1);
    }
  };

  const handleRunValidation = async () => {
    if (!app) return;
    setIsValidating(true);
    try {
      if ((await handleSaveDraft()) === 'stale') return;
      const val = await requirementsApi.executeValidation(app.id);
      setValidationRun(val);
    } catch (err) {
      console.error('Validation execution failed:', err);
    } finally {
      setIsValidating(false);
    }
  };

  if (isLoading) {
    return (
      <Card style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
        <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 12px' }} />
        <p style={{ fontSize: 14 }}>Loading statutory requirements...</p>
      </Card>
    );
  }

  if (loadError || !app) {
    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <Link to="/applications" style={{ fontSize: 13, color: 'var(--orange-deep)' }}>
            ← Back to Applications
          </Link>
        </div>
        <EmptyState
          icon={<FileText size={48} />}
          title="Application Not Found"
          description={loadError || "The requested statutory application could not be found."}
          action={
            <Button variant="primary" onClick={() => navigate('/applications')}>
              Back to Applications
            </Button>
          }
        />
      </div>
    );
  }

  const isReview = step === wizardSteps.length - 1;
  const pct = completeness?.percentage || 0;
  const totalRequired = completeness?.total_mandatory ?? 0;
  const doneRequired = completeness?.completed_mandatory ?? 0;
  const businessName = values.business_name || customer?.legal_name || customer?.display_name || app.customer_business || app.customer_name || 'Application';

  // Missing required fields per step, from the service's field definitions.
  const isEmpty = (v: any) => v == null || (typeof v === 'string' && v.trim() === '') || (Array.isArray(v) && v.length === 0);
  const missingByStep: number[] = wizardSteps.map(() => 0);
  definitions.filter(d => d.is_required && isEmpty(values[d.field_key])).forEach(d => {
    const idx = SECTION_TO_STEP[d.section];
    if (idx != null) missingByStep[idx] += 1;
  });
  const hasDefinitions = definitions.some(d => d.is_required);

  const failed = !!saveMessage?.includes('Failed');

  // Validation problems (from the last check), per section, so they can be fixed right here.
  const openIssues = (validationRun?.issues ?? []).filter(i => i.resolution_status !== 'resolved');
  const issuesByStep: number[] = wizardSteps.map(() => 0);
  openIssues.forEach(i => { const s = stepForField(i.field_key); if (s != null) issuesByStep[s] += 1; });
  const stepIssues = openIssues.filter(i => stepForField(i.field_key) === step);
  const fieldIssues: Record<string, string> = {};
  stepIssues.forEach(i => { const l = i.field_key ? FORM_LABEL[i.field_key] : undefined; if (l && !fieldIssues[l]) fieldIssues[l] = i.explanation; });
  const focusField = searchParams.get('field');
  const focusLabel = focusField && stepForField(focusField) === step ? FORM_LABEL[focusField] ?? null : null;

  const sourceByLabel: Record<string, FieldSourceInfo> = {};
  const sourceKeyByLabel: Record<string, string> = {};
  Object.entries(sourcesQ.data ?? {}).forEach(([key, s]) => {
    const label = FORM_LABEL[key];
    if (!label) return;
    if (s.attention) {
      sourceByLabel[label] = {
        text: s.attention === 'conflict' ? 'Documents disagree' : 'Document shows another value',
        title: 'Open the document review to compare', attention: true,
      };
    } else if (s.source_type === 'document_extracted' && !s.human_edited && s.document_id) {
      sourceByLabel[label] = {
        text: `From ${docTypeLabel(s.doc_type)}${s.confidence != null ? ` · ${pctLabel(s.confidence)}` : ''}`,
        title: `${s.document_name ?? 'Document'}${s.page ? `, page ${s.page}` : ''} - click to see where it was read`,
        attention: false,
      };
    } else {
      return;
    }
    sourceKeyByLabel[label] = key;
  });
  const openSource = (label: string) => {
    const key = sourceKeyByLabel[label];
    const s = key ? sourcesQ.data?.[key] : undefined;
    if (key && s?.document_id && !s.attention) {
      setSrcViewer({ docId: s.document_id, title: `${docTypeLabel(s.doc_type)} — ${s.document_name ?? ''}`, key });
    } else {
      navigate(`/applications/${numericApplicationId}/auto-fill-review`);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="wiz-header">
        <div>
          <Link to={`/applications/${app.id}`} className="wiz-back">
            <ArrowLeft size={14} /> Back to application
          </Link>
          <h1 className="wiz-title">Application form</h1>
          <p className="wiz-subtitle">
            {businessName} · <span style={{ fontFamily: 'var(--mono)' }}>{app.application_number}</span>
            {app.service_name ? ` · ${app.service_name}` : ''}
          </p>
        </div>
        <Button
          variant={showClientLink ? 'primary' : 'secondary'}
          icon={<Send size={15} />}
          onClick={() => setShowClientLink(v => !v)}
        >
          {showClientLink ? 'Hide client link' : 'Send form to client'}
        </Button>
      </div>

      {showClientLink && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
            Share this link so the client can fill the form themselves. Their answers appear here automatically.
          </p>
          <ClientLinkPanel applicationId={app.id} onClientDataChanged={loadData} />
        </div>
      )}

      <div className="wiz-layout">
        {/* Left: progress + sections */}
        <aside className="wiz-side">
          <div className="wiz-progress">
            {totalRequired > 0 ? (
              <>
                <div className="wiz-progress-top">
                  <span>{pct === 100 ? 'All required fields filled' : `${totalRequired - doneRequired} required field${totalRequired - doneRequired === 1 ? '' : 's'} left`}</span>
                  <strong>{pct}%</strong>
                </div>
                <ProgressBar value={pct} />
              </>
            ) : (
              <div className="wiz-progress-top"><span>Fill each section, then review.</span></div>
            )}
          </div>

          <ol className="wiz-steps">
            {wizardSteps.map((s, i) => {
              const missing = missingByStep[i];
              const complete = hasDefinitions && missing === 0 && i < wizardSteps.length - 1;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    className={`wiz-step ${step === i ? 'is-active' : ''} ${complete ? 'is-complete' : ''}`}
                    onClick={() => setStep(i)}
                  >
                    <span className="wiz-step-dot">{complete && step !== i ? <Check size={12} strokeWidth={3} /> : i + 1}</span>
                    <span className="wiz-step-label">{s.label}</span>
                    {missing > 0 ? (
                      <span className="wiz-step-missing" title={`${missing} required field(s) missing`}>{missing}</span>
                    ) : issuesByStep[i] > 0 ? (
                      <span className="wiz-step-missing" title={`${issuesByStep[i]} validation error(s)`}>!</span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Right: the current section */}
        <Card>
          <div className="wiz-section-head">
            <div className="wiz-section-eyebrow">Section {step + 1} of {wizardSteps.length}</div>
            <h2 className="wiz-section-title">{wizardSteps[step].label}</h2>
            <p className="wiz-section-desc">{wizardSteps[step].description}</p>
          </div>

          {stepIssues.length > 0 && (
            <div className="wiz-issues">
              <div className="wiz-issues-title">
                <AlertCircle size={16} /> Fix {stepIssues.length === 1 ? 'this problem' : `these ${stepIssues.length} problems`} in this section
              </div>
              <ul>
                {stepIssues.map((i, n) => (
                  <li key={n} className={i.field_key === focusField ? 'is-focus' : ''}>
                    <strong>{labelForField(i.field_key)}:</strong> {i.explanation}
                  </li>
                ))}
              </ul>
              <div className="wiz-issues-hint">After fixing, click <strong>Save</strong>, then run the checks again in the Review section.</div>
            </div>
          )}

          <FieldIssuesContext.Provider value={{ issues: fieldIssues, focus: focusLabel }}>
          <FieldSourceContext.Provider value={{ byLabel: sourceByLabel, open: openSource }}>

          {step === 0 && <BusinessForm values={values} onChange={updateField} />}
          {step === 1 && <PersonForm values={values} onChange={updateField} />}
          {step === 2 && <ContactForm values={values} onChange={updateField} />}
          {step === 3 && <AddressForm values={values} onChange={updateField} />}
          {step === 4 && <BankForm values={values} onChange={updateField} />}
          {step === 5 && <ActivityForm values={values} onChange={updateField} />}
          {step === 6 && <EnterpriseForm values={values} onChange={updateField} />}
          {step === 7 && <DeclarationsForm values={values} onChange={updateField} />}
          {step === 8 && (
            <ReviewForm
              app={app}
              customer={customer}
              values={values}
              completeness={completeness}
              validationRun={validationRun}
              isValidating={isValidating}
              onRunValidation={handleRunValidation}
              onNavigateStep={(idx) => setStep(idx)}
            />
          )}
          </FieldSourceContext.Provider>
          </FieldIssuesContext.Provider>
          {srcViewer && (
            <DocumentBoxViewer
              docId={srcViewer.docId}
              title={srcViewer.title}
              pages={srcViewerQ.data?.run?.pages}
              highlight={srcViewer.key}
              boxes={(srcViewerQ.data?.candidates ?? []).map(c => ({
                key: c.field_key, value: c.value, bbox: c.bbox, page: c.page, confidence: c.confidence, band: c.band,
              }))}
              onClose={() => setSrcViewer(null)}
            />
          )}

          {saveMessage?.startsWith('Failed to save:') && (
            <div role="alert" className="doc-msg is-error" style={{ margin: '12px 0', borderRadius: 8 }}>
              {saveMessage.replace('Failed to save: ', 'Not saved: ')}
            </div>
          )}

          {/* Footer */}
          <div className="wiz-footer">
            <Button
              variant="ghost"
              onClick={() => step > 0 && setStep(step - 1)}
              disabled={step === 0}
              icon={<ArrowLeft size={16} />}
            >
              Previous
            </Button>

            <div className="wiz-footer-right">
              {saveMessage && (
                <span className={`wiz-saved ${failed ? 'is-error' : ''}`}>
                  {failed ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
                  {failed ? 'Could not save — try again' : 'Saved'}
                </span>
              )}
              <Button variant="secondary" icon={<Save size={16} />} onClick={handleSaveDraft} disabled={isSaving}>
                {isSaving ? 'Saving…' : 'Save'}
              </Button>
              {isReview ? (
                <Button variant="primary" onClick={() => navigate(`/applications/${app.id}`)}>
                  Done — back to application <ArrowRight size={16} />
                </Button>
              ) : (
                <Button variant="primary" onClick={handleNextStep} disabled={isSaving}>
                  Save & continue <ArrowRight size={16} />
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

/** Field key → the label shown on the form (used to mark a field that failed validation). */
const FORM_LABEL: Record<string, string> = {
  business_name: 'Enterprise Name', organization_type: 'Organization / Enterprise Type', email: 'Official Email',
  pan: 'Enterprise PAN', pan_name: 'Name as per PAN', dob: 'Date of Birth / Incorporation (as per PAN)',
  applicant_name: 'Authorised Partner / Signatory Legal Name', gender: 'Entrepreneur Gender',
  social_category: 'Social Category', divyang: 'Specially Abled (Divyang)', aadhaar: 'Aadhaar Number',
  signatory_pan: 'Signatory PAN', mobile: 'Primary Mobile Number (OTP Linked)',
  addr_flat: 'Flat / Door / Block No.', addr_premises: 'Name of Premises / Building', addr_village: 'Village / Town',
  addr_block: 'Block', addr_road: 'Road / Street / Lane', addr_city: 'City', addr_pincode: 'PIN Code',
  addr_district: 'District', dic_center: 'District Industries Centre (DIC)',
  bank_name: 'Bank Name', ifsc: 'IFS Code', bank_account: 'Bank Account Number', branch: 'Branch Name',
  incorporation_date: 'Date of Incorporation / Registration', commencement_status: 'Business Commenced Status',
  commencement_date: 'Date of Commencement (Q17)', itr_filed: 'Filed ITR for PY 2024-25? (4.2)',
  gstin_status: 'Do you have GSTIN? (4.3)', gstin_number: 'GSTIN Number',
  previous_uam: 'Previous EM-II / UAM Registration (Q16)', previous_uam_type: 'Previous EM-II / UAM Registration (Q16)',
};

/** Backend section names → wizard step index (used to show missing fields per section). */
const SECTION_TO_STEP: Record<string, number> = {
  'Business Identity': 0,
  'Authorised Person': 1,
  'Contact Details': 2,
  'Address': 3,
  'Address & DIC': 3,
  'Address & Plants': 3,
  'Plant Details': 3,
  'Bank Information': 4,
  'Activity & Classification': 5,
  'Activity & NIC Codes': 5,
  'Enterprise Information': 6,
  'Tax, Investment & Turnover': 6,
  'Declarations': 7,
};

// 1. Business Form
export function BusinessForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Enterprise Name" required>
        <input
          className="input"
          placeholder="e.g. Acme Industries Private Limited"
          value={values.business_name || ''}
          onChange={(e) => onChange('business_name', e.target.value)}
        />
      </Field>

      <Field label="Organization / Enterprise Type" required>
        <select
          className="select"
          value={values.organization_type || 'Proprietorship'}
          onChange={(e) => onChange('organization_type', e.target.value)}
        >
          <option value="Proprietorship">Proprietorship</option>
          <option value="Partnership">Partnership</option>
          <option value="Hindu Undivided Family (HUF)">Hindu Undivided Family (HUF)</option>
          <option value="Private Limited Company">Private Limited Company</option>
          <option value="Public Limited Company">Public Limited Company</option>
          <option value="Limited Liability Partnership (LLP)">Limited Liability Partnership (LLP)</option>
          <option value="Co-operative">Co-operative</option>
          <option value="Society">Society</option>
          <option value="Trust">Trust</option>
        </select>
      </Field>

      <Field label="Official Email" required>
        <input
          className="input"
          type="email"
          placeholder="contact@example.in"
          value={values.email || ''}
          onChange={(e) => onChange('email', e.target.value)}
        />
      </Field>

      <Field label="Enterprise PAN" required helper="10-digit Income Tax PAN (e.g. ABCDE1234F)">
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)', textTransform: 'uppercase' }}
          placeholder="e.g. ABCDE1234F"
          maxLength={10}
          value={values.pan || ''}
          onChange={(e) => onChange('pan', e.target.value.toUpperCase())}
        />
      </Field>

      <Field label="Name as per PAN" helper="Leave blank to use the enterprise / signatory name">
        <input
          className="input"
          placeholder="Name exactly as printed on PAN"
          value={values.pan_name || ''}
          onChange={(e) => onChange('pan_name', e.target.value)}
        />
      </Field>

      <Field label="Date of Birth / Incorporation (as per PAN)" helper="DD-MM-YYYY — leave blank to use the incorporation date">
        <input
          className="input"
          type="date"
          max={new Date().toISOString().slice(0, 10)}
          value={values.dob || ''}
          onChange={(e) => onChange('dob', e.target.value)}
        />
      </Field>
    </div>
  );
}

// 2. Authorised Person
export function PersonForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Authorised Partner / Signatory Legal Name" required>
        <input
          className="input"
          placeholder="Full legal name as per Aadhaar"
          value={values.applicant_name || ''}
          onChange={(e) => onChange('applicant_name', e.target.value)}
        />
      </Field>

      <Field label="Entrepreneur Gender" required>
        <select
          className="select"
          value={values.gender || 'Male'}
          onChange={(e) => onChange('gender', e.target.value)}
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </Field>

      <Field label="Social Category" required>
        <select
          className="select"
          value={values.social_category || 'General'}
          onChange={(e) => onChange('social_category', e.target.value)}
        >
          <option value="General">General</option>
          <option value="OBC">OBC (Other Backward Class)</option>
          <option value="SC">SC (Scheduled Caste)</option>
          <option value="ST">ST (Scheduled Tribe)</option>
        </select>
      </Field>

      <Field label="Specially Abled (Divyang)" required>
        <select
          className="select"
          value={values.divyang || 'No'}
          onChange={(e) => onChange('divyang', e.target.value)}
        >
          <option value="No">No</option>
          <option value="Yes">Yes</option>
        </select>
      </Field>

      <Field label="Aadhaar Number" required helper="12 digits or UIDAI-compliant masked format">
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="XXXX-XXXX-XXXX"
          value={values.aadhaar || ''}
          onChange={(e) => onChange('aadhaar', e.target.value)}
        />
      </Field>

      <Field label="Signatory PAN" helper="Personal PAN of the signatory">
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)', textTransform: 'uppercase' }}
          placeholder="e.g. ABCDE1234F"
          maxLength={10}
          value={values.signatory_pan || ''}
          onChange={(e) => onChange('signatory_pan', e.target.value.toUpperCase())}
        />
      </Field>
    </div>
  );
}

// 3. Contact Details
export function ContactForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Primary Mobile Number (OTP Linked)" required helper="Aadhaar & Statutory Portal OTPs will be sent here">
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="9876543210"
          maxLength={13}
          value={values.mobile || ''}
          onChange={(e) => onChange('mobile', e.target.value)}
        />
      </Field>

      <Field label="Official Communication Email" required>
        <input
          className="input"
          type="email"
          placeholder="email@example.in"
          value={values.email || ''}
          onChange={(e) => onChange('email', e.target.value)}
        />
      </Field>
    </div>
  );
}

// 4. Address & Plants (Udyam Q14 Official Address + Q15 Plant/Unit locations)
const SECTION_TITLE = { fontSize: 13, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' } as const;
const GRID3 = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 } as const;

/** Compose the legacy single-line `official_address` summary from the granular fields. */
function composeAddress(v: Record<string, any>): string {
  return [v.addr_flat, v.addr_premises, v.addr_road, v.addr_village, v.addr_block, v.addr_city, v.addr_district, v.addr_state, v.addr_pincode]
    .map((x) => (x == null ? '' : String(x).trim()))
    .filter(Boolean)
    .join(', ');
}

export function AddressForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  const setAddr = (key: string, val: string) => {
    onChange(key, val);
    onChange('official_address', composeAddress({ ...values, [key]: val }));
  };
  const state: string = values.addr_state || '';
  const districts = getDistricts(state);

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h3 style={SECTION_TITLE}>Official Address of Enterprise (Q14)</h3>
        <div style={GRID3}>
          <Field label="Flat / Door / Block No." required>
            <input className="input" placeholder="e.g. 12A" value={values.addr_flat || ''}
              onChange={(e) => setAddr('addr_flat', e.target.value)} />
          </Field>
          <Field label="Name of Premises / Building" required>
            <input className="input" placeholder="e.g. Sri Lakshmi Complex" value={values.addr_premises || ''}
              onChange={(e) => setAddr('addr_premises', e.target.value)} />
          </Field>
          <Field label="Village / Town" required>
            <input className="input" placeholder="Village / Town" value={values.addr_village || ''}
              onChange={(e) => setAddr('addr_village', e.target.value)} />
          </Field>
          <Field label="Block" helper="Optional">
            <input className="input" placeholder="Block" value={values.addr_block || ''}
              onChange={(e) => setAddr('addr_block', e.target.value)} />
          </Field>
          <Field label="Road / Street / Lane" required>
            <input className="input" placeholder="Road / Street / Lane" value={values.addr_road || ''}
              onChange={(e) => setAddr('addr_road', e.target.value)} />
          </Field>
          <Field label="City" required>
            <input className="input" placeholder="City" value={values.addr_city || ''}
              onChange={(e) => setAddr('addr_city', e.target.value)} />
          </Field>
          <Field label="PIN Code" required helper="6-digit postal code">
            <input className="input" style={{ fontFamily: 'var(--mono)' }} placeholder="600001" maxLength={6}
              inputMode="numeric" value={values.addr_pincode || ''}
              onChange={(e) => setAddr('addr_pincode', e.target.value.replace(/\D/g, ''))} />
          </Field>
          <Field label="State / UT" required>
            <select className="select" value={state}
              onChange={(e) => {
                setAddr('addr_state', e.target.value);
                onChange('addr_district', '');
              }}>
              <option value="">Choose State / UT</option>
              {STATE_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="District" required helper={state ? 'Choose from the list or type if not listed' : 'Select a State / UT first'}>
            <input className="input" list="addr-district-options" disabled={!state}
              placeholder={state ? 'Choose District' : 'Select a State / UT first'} value={values.addr_district || ''}
              onChange={(e) => setAddr('addr_district', e.target.value)} />
            <datalist id="addr-district-options">
              {districts.map((d) => <option key={d} value={d} />)}
            </datalist>
          </Field>
          <Field label="District Industries Centre (DIC)" required helper="Usually the DIC of your district">
            <input className="input" list="dic-options" placeholder="e.g. Chennai" value={values.dic_center || ''}
              onChange={(e) => onChange('dic_center', e.target.value)} />
            <datalist id="dic-options">
              {districts.map((d) => <option key={d} value={d} />)}
            </datalist>
          </Field>
        </div>
      </div>

      <PlantUnitsEditor values={values} onChange={onChange} />
    </div>
  );
}

/** Repeatable Plant / Unit location editor bound to `plant_units_list` (Udyam Q15). */
function PlantUnitsEditor({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  const units = asArray<PlantUnit>(values.plant_units_list);

  const commit = (next: PlantUnit[]) => {
    onChange('plant_units_list', next);
    // Legacy one-line mirror for older consumers.
    onChange('plant_units', next
      .map((u, i) => `Unit ${i + 1}: ${u.name || 'Unnamed'}${u.city ? ` - ${u.city}` : ''}`)
      .join(' / '));
  };
  const update = (i: number, key: keyof PlantUnit, val: string) =>
    commit(units.map((u, idx) => (idx === i ? { ...u, [key]: val, ...(key === 'state' ? { district: '' } : {}) } : u)));
  const add = () => commit([...units, { ...EMPTY_UNIT, name: units.length === 0 ? (values.business_name || '') : '' }]);
  const remove = (i: number) => commit(units.filter((_, idx) => idx !== i));
  const copyOfficial = (i: number) =>
    commit(units.map((u, idx) => (idx === i ? {
      ...u,
      flat: values.addr_flat || '', premises: values.addr_premises || '', village: values.addr_village || '',
      block: values.addr_block || '', road: values.addr_road || '', city: values.addr_city || '',
      pincode: values.addr_pincode || '', state: values.addr_state || '', district: values.addr_district || '',
    } : u)));

  return (
    <div>
      <h3 style={SECTION_TITLE}>Location of Plant(s) / Unit(s) (Q15)</h3>
      {units.length === 0 && (
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 12px' }}>
          At least one plant / unit location is required. Add the main unit (you can copy the official address).
        </p>
      )}
      <div style={{ display: 'grid', gap: 16 }}>
        {units.map((u, i) => {
          const unitDistricts = getDistricts(u.state);
          const listId = `plant-${i}-district-options`;
          return (
            <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <strong style={{ fontSize: 13 }}>Unit {i + 1}</strong>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button variant="ghost" onClick={() => copyOfficial(i)}>Copy official address</Button>
                  <Button variant="ghost" icon={<Trash2 size={14} />} onClick={() => remove(i)}>Remove</Button>
                </div>
              </div>
              <div style={GRID3}>
                <Field label="Plant / Unit Name" required>
                  <input className="input" placeholder="e.g. Main Unit" value={u.name}
                    onChange={(e) => update(i, 'name', e.target.value)} />
                </Field>
                <Field label="Flat / Door / Block No." required>
                  <input className="input" value={u.flat} onChange={(e) => update(i, 'flat', e.target.value)} />
                </Field>
                <Field label="Name of Premises / Building" required>
                  <input className="input" value={u.premises} onChange={(e) => update(i, 'premises', e.target.value)} />
                </Field>
                <Field label="Village / Town" required>
                  <input className="input" value={u.village} onChange={(e) => update(i, 'village', e.target.value)} />
                </Field>
                <Field label="Block" helper="Optional">
                  <input className="input" value={u.block} onChange={(e) => update(i, 'block', e.target.value)} />
                </Field>
                <Field label="Road / Street / Lane" required>
                  <input className="input" value={u.road} onChange={(e) => update(i, 'road', e.target.value)} />
                </Field>
                <Field label="City" required>
                  <input className="input" value={u.city} onChange={(e) => update(i, 'city', e.target.value)} />
                </Field>
                <Field label="PIN Code" required>
                  <input className="input" style={{ fontFamily: 'var(--mono)' }} maxLength={6} inputMode="numeric"
                    value={u.pincode} onChange={(e) => update(i, 'pincode', e.target.value.replace(/\D/g, ''))} />
                </Field>
                <Field label="State / UT" required>
                  <select className="select" value={u.state} onChange={(e) => update(i, 'state', e.target.value)}>
                    <option value="">Choose State / UT</option>
                    {STATE_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="District" required>
                  <input className="input" list={listId} disabled={!u.state} value={u.district}
                    placeholder={u.state ? 'Choose District' : 'Select a State / UT first'}
                    onChange={(e) => update(i, 'district', e.target.value)} />
                  <datalist id={listId}>
                    {unitDistricts.map((d) => <option key={d} value={d} />)}
                  </datalist>
                </Field>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 12 }}>
        <Button variant="secondary" icon={<Plus size={14} />} onClick={add}>Add Plant / Unit</Button>
      </div>
    </div>
  );
}

// 5. Bank Information
export function BankForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  const syncBankInfo = (acct: string, ifsc: string, bank: string) => {
    if (acct && ifsc) {
      onChange('bank_info', `${bank || 'Bank'} Acct: ${acct} | IFSC: ${ifsc}`);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Bank Name" required helper="As shown on the portal, e.g. STATE BANK OF INDIA">
        <input
          className="input"
          placeholder="e.g. State Bank of India"
          value={values.bank_name || ''}
          onChange={(e) => {
            onChange('bank_name', e.target.value);
            syncBankInfo(values.bank_account, values.ifsc, e.target.value);
          }}
        />
      </Field>

      <Field label="IFS Code" required helper="11-character RBI IFSC (e.g. SBIN0001624)">
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)', textTransform: 'uppercase' }}
          placeholder="e.g. SBIN0001624"
          maxLength={11}
          value={values.ifsc || ''}
          onChange={(e) => {
            const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
            onChange('ifsc', v);
            syncBankInfo(values.bank_account, v, values.bank_name);
          }}
        />
      </Field>

      <Field label="Bank Account Number" required helper="Digits only">
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="e.g. 3047845896"
          inputMode="numeric"
          maxLength={20}
          value={values.bank_account || ''}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, '');
            onChange('bank_account', v);
            syncBankInfo(v, values.ifsc, values.bank_name);
          }}
        />
      </Field>

      <Field label="Branch Name">
        <input
          className="input"
          placeholder="Branch Name"
          value={values.branch || ''}
          onChange={(e) => onChange('branch', e.target.value)}
        />
      </Field>
    </div>
  );
}

// 6. Activity & NIC Codes (Udyam Q19 Major Activity + Q20 NIC activities)
export function ActivityForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <Field
        label="Major Activity of Unit (Q19)"
        required
        helper="The portal offers Manufacturing or Services; trading enterprises register under Services with a Trading NIC code."
      >
        <select
          className="select"
          value={values.business_activity || 'Services'}
          onChange={(e) => {
            const next = e.target.value;
            onChange('business_activity', next);
            if (next === 'Trading') onChange('services_activity_type', 'Trading');
          }}
        >
          <option value="Services">Services</option>
          <option value="Manufacturing">Manufacturing</option>
          <option value="Trading">Trading (registered as Services)</option>
        </select>
      </Field>

      {values.business_activity !== 'Manufacturing' && (
        <Field
          label="Major Activity Under Services (Q19.1)"
          required
          helper="Shown on the portal only when Q19 is Services. Choose Trading for buying/selling goods, otherwise Non-Trading."
        >
          <select
            className="select"
            value={values.services_activity_type || (values.business_activity === 'Trading' ? 'Trading' : 'Non-Trading')}
            onChange={(e) => onChange('services_activity_type', e.target.value)}
          >
            <option value="Non-Trading">Non-Trading</option>
            <option value="Trading">Trading</option>
          </select>
        </Field>
      )}

      <NicActivitiesEditor values={values} onChange={onChange} />
    </div>
  );
}

/** NIC activity multi-add builder bound to `nic_activities` (Udyam Q20). */
function NicActivitiesEditor({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  const activities = asArray<NicActivity>(values.nic_activities);
  const defaultType: NicActivityType =
    values.business_activity === 'Manufacturing' ? 'Manufacturing'
      : values.business_activity === 'Trading' ? 'Trading' : 'Services';

  const [type, setType] = useState<NicActivityType>(defaultType);
  const [nic2, setNic2] = useState('');
  const [nic4, setNic4] = useState('');
  const [nic5, setNic5] = useState('');
  const [query, setQuery] = useState('');
  const [manual, setManual] = useState('');
  const [error, setError] = useState<string | null>(null);

  const divisions = divisionsForType(type);
  const classes = nic2 ? classesFor(nic2, type) : [];
  const subclasses = nic2 && nic4 ? subclassesFor(nic2, nic4, type) : [];
  const results = query.trim() ? searchNic(query, type) : [];

  const commit = (next: NicActivity[]) => {
    onChange('nic_activities', next);
    onChange('nic_code', next[0]?.nic5 || ''); // legacy mirror of the primary code
  };

  const addActivity = (act: NicActivity) => {
    if (activities.some((a) => a.nic5 === act.nic5)) {
      setError(`NIC ${act.nic5} is already added.`);
      return;
    }
    setError(null);
    commit([...activities, act]);
  };

  const addFromCascade = () => {
    const entry = nic5 ? findNic(nic5) : undefined;
    if (!entry) {
      setError('Choose the 2-digit, 4-digit and 5-digit NIC codes first.');
      return;
    }
    addActivity({ activity_type: type, nic2: entry.nic2, nic4: entry.nic4, nic5: entry.nic5, description: entry.title });
    setNic2(''); setNic4(''); setNic5('');
  };

  const addManual = () => {
    const code = manual.replace(/\D/g, '');
    if (code.length !== 5) {
      setError('Enter a valid 5-digit NIC code.');
      return;
    }
    const entry = findNic(code);
    addActivity({
      activity_type: entry?.type || type,
      nic2: code.slice(0, 2),
      nic4: code.slice(0, 4),
      nic5: code,
      description: entry?.title || 'Manually entered NIC code',
    });
    setManual('');
  };

  return (
    <div>
      <h3 style={SECTION_TITLE}>National Industrial Classification (NIC) Code for Activities (Q20)</h3>
      <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '0 0 12px' }}>
        Add one or more activities. Pick from the 2 → 4 → 5 digit cascade, search by code/keyword, or enter a 5-digit code manually.
      </p>

      <div style={{ display: 'flex', gap: 16, marginBottom: 12, flexWrap: 'wrap' }}>
        {(['Manufacturing', 'Services', 'Trading'] as NicActivityType[]).map((t) => (
          <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="radio"
              name="nic-activity-type"
              checked={type === t}
              onChange={() => { setType(t); setNic2(''); setNic4(''); setNic5(''); }}
            />
            {t}
          </label>
        ))}
      </div>

      <div style={GRID3}>
        <Field label="NIC 2 Digit Code">
          <select className="select" value={nic2} onChange={(e) => { setNic2(e.target.value); setNic4(''); setNic5(''); }}>
            <option value="">Choose 2 Digit NIC Code</option>
            {divisions.map((d) => <option key={d.nic2} value={d.nic2}>{d.nic2} - {d.title}</option>)}
          </select>
        </Field>
        <Field label="NIC 4 Digit Code">
          <select className="select" value={nic4} disabled={!nic2} onChange={(e) => { setNic4(e.target.value); setNic5(''); }}>
            <option value="">Choose 4 Digit NIC Code</option>
            {classes.map((c) => <option key={c.nic4} value={c.nic4}>{c.nic4} - {c.title}</option>)}
          </select>
        </Field>
        <Field label="NIC 5 Digit Code">
          <select className="select" value={nic5} disabled={!nic4} onChange={(e) => setNic5(e.target.value)}>
            <option value="">Choose 5 Digit NIC Code</option>
            {subclasses.map((s) => <option key={s.nic5} value={s.nic5}>{s.nic5} - {s.title}</option>)}
          </select>
        </Field>
      </div>
      <div style={{ marginTop: 8 }}>
        <Button variant="secondary" icon={<Plus size={14} />} onClick={addFromCascade} disabled={!nic5}>
          Add Activity
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 16 }}>
        <Field label="Search NIC Code" helper="Type a code prefix or keywords (filtered by activity type)">
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-muted)' }} />
            <input
              className="input"
              style={{ paddingLeft: 30 }}
              placeholder="e.g. 62011 or software"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {results.length > 0 && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', marginTop: 6, maxHeight: 220, overflowY: 'auto' }}>
              {results.map((r) => (
                <button
                  key={r.nic5}
                  type="button"
                  onClick={() => {
                    addActivity({ activity_type: r.type, nic2: r.nic2, nic4: r.nic4, nic5: r.nic5, description: r.title });
                    setQuery('');
                  }}
                  style={{
                    display: 'block', width: '100%', textAlign: 'left', padding: '8px 10px', fontSize: 12,
                    background: 'var(--white)', border: 'none', borderBottom: '1px solid var(--border)', cursor: 'pointer',
                  }}
                >
                  <strong style={{ fontFamily: 'var(--mono)' }}>{r.nic5}</strong> — {r.title}
                </button>
              ))}
            </div>
          )}
        </Field>

        <Field label="Manual 5-digit NIC Code" helper="For any NIC-2008 code not in the list above">
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              style={{ fontFamily: 'var(--mono)' }}
              placeholder="e.g. 25999"
              maxLength={5}
              inputMode="numeric"
              value={manual}
              onChange={(e) => setManual(e.target.value.replace(/\D/g, ''))}
            />
            <Button variant="secondary" onClick={addManual} disabled={manual.length !== 5}>Add</Button>
          </div>
        </Field>
      </div>

      {error && (
        <div style={{ marginTop: 8, fontSize: 12, color: 'var(--error)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <AlertCircle size={14} /> {error}
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <strong style={{ fontSize: 13 }}>Added activities ({activities.length})</strong>
        {activities.length === 0 ? (
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: '6px 0 0' }}>
            No NIC activities added yet — at least one is required.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            {activities.map((a, i) => (
              <div
                key={`${a.nic5}-${i}`}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
                  padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ fontSize: 12 }}>
                  <Badge>{a.activity_type}</Badge>{' '}
                  <strong style={{ fontFamily: 'var(--mono)' }}>{a.nic2} / {a.nic4} / {a.nic5}</strong> — {a.description}
                </div>
                <Button
                  variant="ghost"
                  icon={<Trash2 size={14} />}
                  onClick={() => commit(activities.filter((_, idx) => idx !== i))}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 7. Enterprise Information
export function EnterpriseForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Date of Incorporation / Registration" required helper="DD-MM-YYYY (day-month-year)">
        <input
          className="input"
          type="date"
          max={new Date().toISOString().slice(0, 10)}
          value={values.incorporation_date || ''}
          onChange={(e) => onChange('incorporation_date', e.target.value)}
        />
      </Field>

      <Field label="Business Commenced Status" required>
        <select
          className="select"
          value={values.commencement_status || 'Yes'}
          onChange={(e) => onChange('commencement_status', e.target.value)}
        >
          <option value="Yes">Yes (Commenced operations)</option>
          <option value="No">No (Pre-operational)</option>
        </select>
      </Field>

      {(values.commencement_status || 'Yes') === 'Yes' && (
        <Field label="Date of Commencement (Q17)" required helper="DD-MM-YYYY — date production / business commenced">
          <input
            className="input"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={values.commencement_date || ''}
            onChange={(e) => onChange('commencement_date', e.target.value)}
          />
        </Field>
      )}

      {/* 4.2 ITR / 4.3 GSTIN — post-PAN classification (portal sections 4.2 & 4.3) */}
      <Field label="Filed ITR for PY 2024-25? (4.2)" required>
        <select
          className="select"
          value={values.itr_filed || 'No'}
          onChange={(e) => onChange('itr_filed', e.target.value)}
        >
          <option value="No">No</option>
          <option value="Yes">Yes</option>
        </select>
      </Field>

      <Field label="Do you have GSTIN? (4.3)" required>
        <select
          className="select"
          value={values.gstin_status || 'No'}
          onChange={(e) => onChange('gstin_status', e.target.value)}
        >
          <option value="No">No</option>
          <option value="Yes">Yes</option>
          <option value="Exempted">Exempted</option>
        </select>
      </Field>

      {values.gstin_status === 'Yes' && (
        <Field label="GSTIN Number" helper="15-character GSTIN">
          <input
            className="input"
            style={{ fontFamily: 'var(--mono)', textTransform: 'uppercase' }}
            placeholder="e.g. 29ABCDE1234F1Z5"
            maxLength={15}
            value={values.gstin_number || ''}
            onChange={(e) => onChange('gstin_number', e.target.value.toUpperCase())}
          />
        </Field>
      )}

      {/* 5. Investment in Plant & Machinery — portal inputs (A) and (B); Net is auto-computed */}
      <Field label="WDV of Plant & Machinery (A, ₹)" required helper="Written Down Value as on 31 Mar 2024-25">
        <input
          className="input"
          type="number"
          placeholder="e.g. 2500000"
          value={values.written_down_value || ''}
          onChange={(e) => onChange('written_down_value', e.target.value)}
        />
      </Field>

      <Field label="Exclusion — Pollution/R&D/Safety (B, ₹)" helper="Self-declaration basis; leave blank for 0">
        <input
          className="input"
          type="number"
          placeholder="e.g. 0"
          value={values.investment_exclusion || ''}
          onChange={(e) => onChange('investment_exclusion', e.target.value)}
        />
      </Field>

      {/* 6. Turnover — Total (A); Export (B) and Net are auto-computed by the portal */}
      <Field label="Total Turnover 2024-25 (A, ₹)" required helper="Total turnover (portal computes Net after export)">
        <input
          className="input"
          type="number"
          placeholder="e.g. 5000000"
          value={values.total_turnover || ''}
          onChange={(e) => onChange('total_turnover', e.target.value)}
        />
      </Field>

      <Field label="Net Investment in Plant & Machinery (₹)" helper="Optional — the portal auto-computes this as (A) − (B)">
        <input
          className="input"
          type="number"
          placeholder="Auto-computed by portal"
          value={values.investment || ''}
          onChange={(e) => onChange('investment', e.target.value)}
        />
      </Field>

      <Field label="Net Annual Turnover (₹)" helper="Optional — the portal auto-computes this as total − export">
        <input
          className="input"
          type="number"
          placeholder="Auto-computed by portal"
          value={values.turnover || ''}
          onChange={(e) => onChange('turnover', e.target.value)}
        />
      </Field>

      {/* 21. Number of persons employed — portal auto-computes the Total */}
      <div style={{ gridColumn: '1 / -1' }}>
        <h3 style={SECTION_TITLE}>Number of Persons Employed (Q21)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16 }}>
          {([
            ['emp_male', 'Male', true],
            ['emp_female', 'Female', true],
            ['emp_others', 'Others', false],
          ] as const).map(([key, label, req]) => (
            <Field key={key} label={label} required={req}>
              <input
                className="input"
                type="number"
                min={0}
                placeholder="e.g. 5"
                value={values[key] ?? ''}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^\d]/g, '');
                  onChange(key, v);
                  const next = { ...values, [key]: v };
                  const total = ['emp_male', 'emp_female', 'emp_others']
                    .reduce((sum, k) => sum + (parseInt(String(next[k] || '0'), 10) || 0), 0);
                  onChange('employment', String(total)); // legacy total mirror
                }}
              />
            </Field>
          ))}
          <Field label="Total" helper="Auto-computed">
            <input
              className="input"
              readOnly
              value={['emp_male', 'emp_female', 'emp_others']
                .reduce((sum, k) => sum + (parseInt(String(values[k] || '0'), 10) || 0), 0)}
            />
          </Field>
        </div>
      </div>

      {/* 16. Previous EM-II / UAM registration */}
      <Field label="Previous EM-II / UAM Registration (Q16)" required>
        <select
          className="select"
          value={values.previous_uam_type || 'N/A'}
          onChange={(e) => {
            onChange('previous_uam_type', e.target.value);
            if (e.target.value === 'N/A') onChange('previous_uam', '');
          }}
        >
          <option value="N/A">N/A (no previous registration)</option>
          <option value="EM-II">EM-II</option>
          <option value="Previous UAM">Previous UAM</option>
        </select>
      </Field>

      {(values.previous_uam_type || 'N/A') !== 'N/A' && (
        <Field label="Previous Registration Number" required helper="EM-II / UAM number being migrated">
          <input
            className="input"
            style={{ fontFamily: 'var(--mono)', textTransform: 'uppercase' }}
            placeholder="e.g. TN02D0012345"
            value={values.previous_uam || ''}
            onChange={(e) => onChange('previous_uam', e.target.value.toUpperCase())}
          />
        </Field>
      )}

    </div>
  );
}

// Udyam Q22–Q27 — portal registration interests (same wording/order as the portal).
const PORTAL_INTEREST_QUESTIONS = [
  ['gem_interest', '22. Are you interested in getting registered on Government e-Market (GeM) Portal?'],
  ['treds_interest', '23. Are you interested in getting registered on TReDS Portals?'],
  ['ncs_interest', '24. Are you interested in getting registered on National Career Service (NCS) Portal?'],
  ['nsic_interest', '25. Are you interested in getting registered on NSIC B2B Portal?'],
  ['skillindia_interest', '27. Are you interested in getting registered on Skill India Digital Portal?'],
] as const;

function PortalInterestQuestions({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <div
      style={{
        padding: '6px 14px',
        background: 'var(--surface-1)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border)',
      }}
    >
      {PORTAL_INTEREST_QUESTIONS.map(([key, question], i) => {
        const current = values[key] === 'Yes' ? 'Yes' : 'No';
        return (
          <div
            key={key}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              padding: '12px 0',
              borderTop: i === 0 ? 'none' : '1px solid var(--border)',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, flex: '1 1 320px' }}>
              {question} <span style={{ color: 'var(--error)' }}>*</span>
            </div>
            <div role="radiogroup" aria-label={question} style={{ display: 'flex', gap: 20 }}>
              {(['Yes', 'No'] as const).map((opt) => (
                <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name={key}
                    value={opt}
                    checked={current === opt}
                    onChange={() => onChange(key, opt)}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 8. Declarations
export function DeclarationsForm({ values, onChange }: { values: Record<string, any>; onChange: (k: string, v: any) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <label
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          padding: 14,
          background: 'var(--surface-1)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)',
          cursor: 'pointer',
        }}
      >
        <input
          type="checkbox"
          className="checkbox"
          style={{ marginTop: 3 }}
          checked={values.child_labour_declaration === true}
          onChange={(e) => onChange('child_labour_declaration', e.target.checked)}
        />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>
            Child & Adolescent Labour Prohibition Statutory Declaration *
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            I solemnly declare that no child or adolescent labour is employed in the enterprise in accordance with the Child and Adolescent Labour (Prohibition and Regulation) Act, 1986.
          </div>
        </div>
      </label>

      <PortalInterestQuestions values={values} onChange={onChange} />

      <label
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          padding: 14,
          background: 'var(--surface-1)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)',
          cursor: 'pointer',
        }}
      >
        <input
          type="checkbox"
          className="checkbox"
          style={{ marginTop: 3 }}
          checked={values.declaration === true}
          onChange={(e) => onChange('declaration', e.target.checked)}
        />
        <div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>
            Self Declaration of Statutory Accuracy & Aadhaar Consent *
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            I hereby declare that all particulars furnished above are true and complete to the best of my knowledge and belief. I authorise TAXLA to prepare the statutory submission for the Ministry of MSME.
          </div>
        </div>
      </label>
    </div>
  );
}

// 9. Review & Submit Form
function ReviewForm({
  app: _app,
  customer: _customer,
  values,
  completeness,
  validationRun,
  isValidating,
  onRunValidation,
  onNavigateStep,
}: {
  app: any;
  customer: any;
  values: Record<string, any>;
  completeness: CompletenessInfo | null;
  validationRun: ValidationRun | null;
  isValidating: boolean;
  onRunValidation: () => void;
  onNavigateStep: (idx: number) => void;
}) {
  const isComplete = completeness?.is_complete ?? false;
  const pct = completeness?.percentage || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Completeness Summary Banner */}
      <div
        style={{
          padding: 16,
          background: isComplete ? 'var(--success-bg)' : 'var(--orange-tint)',
          border: `1px solid ${isComplete ? 'var(--success-border)' : 'var(--orange-border)'}`,
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h4 style={{ fontSize: 14, fontWeight: 600, color: isComplete ? 'var(--success)' : 'var(--orange-deep)' }}>
            {isComplete ? 'All Mandatory Requirements Complete' : 'Mandatory Requirements Incomplete'}
          </h4>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
            {completeness?.completed_mandatory || 0} of {completeness?.total_mandatory ?? 0} required fields completed ({pct}%).
          </p>
        </div>
        <Badge variant={isComplete ? 'success' : 'warning'} size="md">
          {pct}% Completed
        </Badge>
      </div>

      {/* Grid of Entered Values */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <div style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Business Identity</span>
            <button onClick={() => onNavigateStep(0)} style={{ fontSize: 11, color: 'var(--orange-deep)', background: 'none', border: 'none', cursor: 'pointer' }}>Edit</button>
          </div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{values.business_name || '—'}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Type: {values.organization_type || '—'} · PAN: {values.pan || '—'}</div>
        </div>

        <div style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Authorised Person</span>
            <button onClick={() => onNavigateStep(1)} style={{ fontSize: 11, color: 'var(--orange-deep)', background: 'none', border: 'none', cursor: 'pointer' }}>Edit</button>
          </div>
          <div style={{ fontSize: 13, fontWeight: 600 }}>{values.applicant_name || '—'}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Aadhaar: {values.aadhaar || '—'} · Gender: {values.gender || '—'} · Category: {values.social_category || 'General'} · Divyang: {values.divyang || 'No'}
          </div>
        </div>

        <div style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Contact & Official Address</span>
            <button onClick={() => onNavigateStep(2)} style={{ fontSize: 11, color: 'var(--orange-deep)', background: 'none', border: 'none', cursor: 'pointer' }}>Edit</button>
          </div>
          <div style={{ fontSize: 13 }}>{values.mobile || '—'} · {values.email || '—'}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            {composeAddress(values) || values.official_address || '—'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            DIC: {values.dic_center || '—'} · Plant/Units: {asArray(values.plant_units_list).length}
          </div>
        </div>

        <div style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Bank & Classification</span>
            <button onClick={() => onNavigateStep(5)} style={{ fontSize: 11, color: 'var(--orange-deep)', background: 'none', border: 'none', cursor: 'pointer' }}>Edit</button>
          </div>
          <div style={{ fontSize: 13 }}>{values.bank_name || '—'} · IFSC: {values.ifsc || '—'} · Acct: {values.bank_account || '—'}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Activity: {values.business_activity || 'Services'} · NIC:{' '}
            {asArray<NicActivity>(values.nic_activities).map((a) => a.nic5).join(', ') || values.nic_code || '—'}
          </div>
        </div>

        <div style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Enterprise Details</span>
            <button onClick={() => onNavigateStep(6)} style={{ fontSize: 11, color: 'var(--orange-deep)', background: 'none', border: 'none', cursor: 'pointer' }}>Edit</button>
          </div>
          <div style={{ fontSize: 13 }}>Commenced: {values.commencement_status || 'Yes'} · Incorp: {values.incorporation_date || '—'}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            WDV: ₹{values.written_down_value || '—'} · Turnover: ₹{values.total_turnover || '—'} · Staff (M/F/O):{' '}
            {values.emp_male || 0}/{values.emp_female || 0}/{values.emp_others || 0}
          </div>
        </div>
      </div>

      {/* Deterministic Validation Section */}
      <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600 }}>Statutory Validation Pre-Check</h4>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              Runs deterministic rule engine against entered PAN, Aadhaar, IFSC, and financial thresholds.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} className={isValidating ? 'animate-spin' : ''} />}
            onClick={onRunValidation}
            disabled={isValidating}
          >
            {isValidating ? 'Validating...' : 'Run Statutory Validation'}
          </Button>
        </div>

        {validationRun ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Badge variant={validationRun.is_passed ? 'success' : 'error'} size="sm">
                {validationRun.is_passed ? 'Validation Passed' : `${validationRun.summary?.errors || 0} Issue(s) Detected`}
              </Badge>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Evaluated at {new Date(validationRun.executed_at).toLocaleTimeString()}
              </span>
            </div>

            {validationRun.issues && validationRun.issues.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {validationRun.issues.map((iss, i) => (
                  <div
                    key={i}
                    style={{
                      padding: '8px 10px',
                      background: iss.severity === 'error' ? 'var(--error-bg)' : 'var(--warning-bg)',
                      border: `1px solid ${iss.severity === 'error' ? 'var(--error-border)' : 'var(--warning-border)'}`,
                      borderRadius: 'var(--radius-sm)',
                      fontSize: 12,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                    }}
                  >
                    <AlertCircle size={14} style={{ color: iss.severity === 'error' ? 'var(--error)' : 'var(--warning)', marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <strong style={{ textTransform: 'capitalize' }}>{iss.field_key || 'Validation'}:</strong> {iss.explanation}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            No validation run executed yet. Click "Run Statutory Validation" to verify all fields.
          </p>
        )}
      </div>
    </div>
  );
}
