/** Services for the production-hardening phases: automation ops, audit, certificates, Udyam, documents, payments. */
import { apiClient } from './api-client';
import { ENDPOINTS } from './endpoints';
import type { WorkflowRunOut } from './workflow.service';

// ------------------------------------------------------------------ automation
export interface AutomationConfig {
  execution: 'inline' | 'queue';
  browser_mode: 'cdp_desktop' | 'headless' | 'xvfb';
  checkpoint_sla_seconds: number;
  require_payment_before_live: boolean;
  resume_supported: boolean;
}
export interface WorkerOut {
  id: string; hostname: string; capacity: number; active_runs: number; status: string;
  adapter_version: string; browser_mode: string; live_view_url?: string | null; last_seen_at: string;
}
export interface PortalLimitOut {
  portal_code: string; max_concurrent: number; min_start_interval_seconds: number; paused: boolean;
  paused_reason?: string | null; updated_at: string; slots_in_use?: number | null;
}

export const automationService = {
  config: () => apiClient<AutomationConfig>(ENDPOINTS.AUTOMATION.CONFIG),
  queue: () => apiClient<WorkflowRunOut[]>(ENDPOINTS.AUTOMATION.QUEUE),
  setPriority: (runId: number, priority: number) =>
    apiClient<WorkflowRunOut>(ENDPOINTS.AUTOMATION.PRIORITY(runId), { method: 'POST', body: JSON.stringify({ priority }) }),
  bulkStart: (application_ids: number[], mode: string) =>
    apiClient<{ results: any[]; started: number }>(ENDPOINTS.AUTOMATION.BULK_START, {
      method: 'POST', body: JSON.stringify({ application_ids, mode }),
    }),
  workers: () => apiClient<WorkerOut[]>(ENDPOINTS.AUTOMATION.WORKERS),
  drain: (id: string) => apiClient<WorkerOut>(ENDPOINTS.AUTOMATION.DRAIN(id), { method: 'POST' }),
  portals: () => apiClient<PortalLimitOut[]>(ENDPOINTS.AUTOMATION.PORTALS),
  updatePortal: (code: string, body: Partial<Pick<PortalLimitOut, 'max_concurrent' | 'min_start_interval_seconds' | 'paused' | 'paused_reason'>>) =>
    apiClient<PortalLimitOut>(ENDPOINTS.AUTOMATION.PORTAL(code), { method: 'PUT', body: JSON.stringify(body) }),
  notifications: () => apiClient<{ id: number; payload: any; status: string; created_at: string }[]>(ENDPOINTS.AUTOMATION.NOTIFICATIONS),
};

// ------------------------------------------------------------------ audit
export interface AuditLogOut {
  id: number; seq?: number | null; user_id?: number | null; actor_type: string; action: string;
  entity_name: string; entity_id?: string | null; request_id?: string | null;
  before_state?: Record<string, any> | null; after_state?: Record<string, any> | null;
  ip_address?: string | null; timestamp: string; row_hash?: string | null;
}
export const auditService = {
  list: (params: { entity?: string; entity_id?: string; action?: string; limit?: number; offset?: number } = {}) =>
    apiClient<AuditLogOut[]>(ENDPOINTS.AUDIT.LOGS, { params }),
  verify: () => apiClient<{ valid: boolean; checked: number; broken_at_seq: number | null }>(ENDPOINTS.AUDIT.VERIFY),
};

// ------------------------------------------------------------------ certificates
export interface CertificateOut {
  id: number; application_id: number; workflow_run_id?: number | null; certificate_type: string;
  registration_number: string; enterprise_name?: string | null; classification?: string | null;
  issued_at?: string | null; artifact_id?: number | null; verification_status: string;
  verified_at?: string | null; created_at: string;
}
export const certificateService = {
  list: (appId: number) => apiClient<CertificateOut[]>(ENDPOINTS.CERTIFICATES.BY_APPLICATION(appId)),
  verify: (certId: number, status: 'manual_verified' | 'mismatch', note?: string) =>
    apiClient<CertificateOut>(ENDPOINTS.CERTIFICATES.VERIFY(certId), { method: 'POST', body: JSON.stringify({ status, note }) }),
};

// ------------------------------------------------------------------ Udyam (MSME)
export interface ReadinessItem { key: string; label: string; status: 'verified' | 'needs_review' | 'missing'; detail?: string | null }
export interface UdyamSummary {
  applications_by_stage: Record<string, number>; runs_today: number; runs_waiting_checkpoint: number;
  runs_outcome_unknown: number; success_rate_30d?: number | null; certificates_issued_30d: number;
  portal_paused: boolean; portal_paused_reason?: string | null;
}
export interface ClassificationResult {
  category: 'micro' | 'small' | 'medium' | 'not_eligible'; by_investment: string; by_turnover: string;
  investment_inr: string; turnover_inr: string; thresholds: Record<string, { max_investment_inr: string; max_turnover_inr: string }>;
  warnings: string[];
}
export interface NicCodeOut { code: string; section: string; division: string; group_code: string; class_code: string; description: string; activity_type: string }
export interface NicActivityOut { id: number; application_id: number; nic_code: string; is_primary: boolean; source: string; status: string; confidence?: number | null; reason?: string | null; created_at: string }
export interface DuplicateMatch { application_id: number; application_number: string; stage: string; matched_on: string[]; registration_number?: string | null }

export const udyamService = {
  readiness: () => apiClient<ReadinessItem[]>(ENDPOINTS.UDYAM.READINESS),
  summary: () => apiClient<UdyamSummary>(ENDPOINTS.UDYAM.SUMMARY),
  classify: (investment_inr: string, turnover_inr: string, export_turnover_inr = '0') =>
    apiClient<ClassificationResult>(ENDPOINTS.UDYAM.CLASSIFY, {
      method: 'POST', body: JSON.stringify({ investment_inr, turnover_inr, export_turnover_inr }),
    }),
  classifyApplication: (appId: number) => apiClient<ClassificationResult>(ENDPOINTS.UDYAM.APP_CLASSIFICATION(appId), { method: 'POST' }),
  duplicateCheck: (params: { pan?: string; aadhaar?: string; exclude_application_id?: number }) =>
    apiClient<{ duplicate: boolean; matches: DuplicateMatch[] }>(ENDPOINTS.UDYAM.DUPLICATE_CHECK, { params }),
  nicSearch: (q: string, activity_type?: string) => apiClient<NicCodeOut[]>(ENDPOINTS.UDYAM.NIC_SEARCH, { params: { q, activity_type } }),
  nicList: (appId: number) => apiClient<NicActivityOut[]>(ENDPOINTS.UDYAM.APP_NIC(appId)),
  nicAdd: (appId: number, nic_code: string, is_primary = false) =>
    apiClient<NicActivityOut>(ENDPOINTS.UDYAM.APP_NIC(appId), { method: 'POST', body: JSON.stringify({ nic_code, is_primary }) }),
  nicSuggest: (appId: number, description: string, activity_type?: string) =>
    apiClient<NicActivityOut[]>(ENDPOINTS.UDYAM.APP_NIC_SUGGEST(appId), { method: 'POST', body: JSON.stringify({ description, activity_type }) }),
  nicDecide: (appId: number, activityId: number, status: 'approved' | 'rejected', is_primary?: boolean) =>
    apiClient<NicActivityOut>(ENDPOINTS.UDYAM.APP_NIC_DECISION(appId, activityId), { method: 'POST', body: JSON.stringify({ status, is_primary }) }),
  recordConsent: (appId: number, purpose: string, accepted: boolean, channel = 'operator_recorded') =>
    apiClient(ENDPOINTS.UDYAM.CONSENTS(appId), { method: 'POST', body: JSON.stringify({ purpose, accepted, channel }) }),
  consents: (appId: number) => apiClient<any[]>(ENDPOINTS.UDYAM.CONSENTS(appId)),
};

// ------------------------------------------------------------------ documents (upload + extraction)
export interface ExtractionCandidate { id: number; document_id: number; field_key: string; value: string; confidence: number; status: string; issue?: string | null; band: 'high' | 'medium' | 'low' }
export const documentIntelService = {
  upload: (applicationId: number, file: File) => {
    const form = new FormData();
    form.append('application_id', String(applicationId));
    form.append('file', file);
    return apiClient<{ id: number; status: string; original_filename: string; classification?: string | null }>(
      ENDPOINTS.DOCUMENT_INTEL.UPLOAD, { method: 'POST', body: form, rawBody: true },
    );
  },
  /** Edit a document: rename and/or set its document type (a new type re-reads it). Needs documents.upload. */
  update: (docId: number, body: { original_filename?: string; classification?: string }) =>
    apiClient<{ id: number; original_filename: string; classification?: string | null; status: string }>(
      `${ENDPOINTS.DOCUMENTS.BASE}/${docId}`, { method: 'PATCH', body: JSON.stringify(body) },
    ),
  /** Put a new file in place of this document (old file kept as an earlier version). Needs documents.upload. */
  replace: (docId: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient<{ id: number; status: string; original_filename: string }>(
      `${ENDPOINTS.DOCUMENTS.BASE}/${docId}/replace`, { method: 'POST', body: form, rawBody: true },
    );
  },
  /** Permanently delete ONE document of this application (server checks it belongs to it). Needs documents.delete.
   *  unverified_fields: form fields filled from it - kept, but no longer marked verified. */
  remove: (docId: number, applicationId: number) =>
    apiClient<{ deleted_document_id: number; application_id: number | null; unverified_fields: string[] }>(
      `${ENDPOINTS.DOCUMENTS.BASE}/${docId}`, { method: 'DELETE', params: { application_id: applicationId } },
    ),
  candidates: (docId: number) => apiClient<ExtractionCandidate[]>(ENDPOINTS.DOCUMENT_INTEL.CANDIDATES(docId)),
  decide: (candidateId: number, decision: 'accept' | 'reject') =>
    apiClient(ENDPOINTS.DOCUMENT_INTEL.DECIDE(candidateId, decision), { method: 'POST' }),
  reExtract: (docId: number) => apiClient(ENDPOINTS.DOCUMENT_INTEL.EXTRACT(docId), { method: 'POST' }),
};

// ------------------------------------------------------------------ payments
export const paymentService = {
  list: (appId: number) => apiClient<{ id: number; provider: string; order_id: string; amount: string; status: string; created_at: string }[]>(ENDPOINTS.PAYMENTS.LIST(appId)),
  recordManual: (appId: number, amount_inr: number, reference: string, method = 'manual') =>
    apiClient<{ ok: boolean; payment_status: string }>(ENDPOINTS.PAYMENTS.MANUAL(appId), {
      method: 'POST', body: JSON.stringify({ amount_inr, reference, method }),
    }),
};
