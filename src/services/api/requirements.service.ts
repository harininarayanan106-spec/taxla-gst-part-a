import apiClient from './api-client';

export interface RequirementDefinition {
  id: number;
  field_key: string;
  section: string;
  label: string;
  data_type: string;
  is_required: boolean;
  is_sensitive: boolean;
  validation_rules: Record<string, any>;
  display_order: number;
}

export interface CompletenessInfo {
  application_id: number;
  total_mandatory: number;
  completed_mandatory: number;
  percentage: number;
  is_complete: boolean;
  stage: string;
}

export interface ApplicationRequirementsData {
  application_id: number;
  definitions: RequirementDefinition[];
  values: Record<string, any>;
  completeness: CompletenessInfo;
  /** field_key -> stored revision (for the stale-write guard on save). */
  revisions?: Record<string, number>;
}

export interface MissingItem {
  field_key: string;
  section: string;
  label: string;
  is_required: boolean;
  reason: string;
}

export interface MissingInformationData {
  application_id: number;
  missing_count: number;
  missing_items: MissingItem[];
}

export interface ValidationIssue {
  id?: number;
  field_key?: string;
  issue_code: string;
  severity: 'error' | 'warning' | 'info';
  explanation: string;
  resolution_status: string;
}

export interface ValidationRun {
  id: number;
  application_id: number;
  application_revision: number;
  status: string;
  is_passed: boolean;
  summary: Record<string, any>;
  executed_at: string;
  issues: ValidationIssue[];
}

export interface ReviewStatus {
  application_id: number;
  is_ready_for_approval: boolean;
  completeness_percentage: number;
  validation_passed: boolean;
  latest_decision?: {
    id: number;
    decision: string;
    comments?: string;
    decided_at: string;
  };
  latest_snapshot?: {
    id: number;
    snapshot_version: number;
    sha256_hash: string;
    canonical_json: Record<string, any>;
    approved_at: string;
  };
}

export const requirementsApi = {
  /** reveal=true returns unmasked Aadhaar/PAN/bank values (requires applications.update; audited server-side). */
  getRequirements: (appId: number, opts: { reveal?: boolean } = {}) =>
    apiClient<ApplicationRequirementsData>(`/applications/${appId}/requirements`, {
      params: opts.reveal ? { reveal: true } : undefined,
    }),

  /** baseRevisions: revisions the editor loaded; the server answers 409 {code:'stale'} if a field changed since. */
  saveRequirements: (appId: number, values: Record<string, any>, baseRevisions?: Record<string, number>) =>
    apiClient<ApplicationRequirementsData>(`/applications/${appId}/requirements`, {
      method: 'PUT',
      body: JSON.stringify(baseRevisions ? { values, base_revisions: baseRevisions } : { values }),
    }),

  getCompleteness: (appId: number) =>
    apiClient<CompletenessInfo>(`/applications/${appId}/completeness`),

  getMissingInformation: (appId: number) =>
    apiClient<MissingInformationData>(`/applications/${appId}/missing-information`),

  executeValidation: (appId: number) =>
    apiClient<ValidationRun>(`/applications/${appId}/validate`, {
      method: 'POST',
    }),

  getLatestValidation: (appId: number) =>
    apiClient<ValidationRun | null>(`/applications/${appId}/validation`),

  getReviewStatus: (appId: number) =>
    apiClient<ReviewStatus>(`/applications/${appId}/review`),

  approveApplication: (appId: number, decision: string = 'approved', comments?: string) =>
    apiClient<any>(`/applications/${appId}/review/approve`, {
      method: 'POST',
      body: JSON.stringify({ decision, comments }),
    }),
};
