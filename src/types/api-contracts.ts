/**
 * Canonical TAXLA API Contracts
 * Shared type definitions across React Frontend, FastAPI Backend, and Automation Workers
 */

export type UUID = string;
export type ISODateString = string;

// Identity & Tenancy
export interface UserContract {
  id: number;
  email: string;
  name: string;
  phone?: string;
  is_active: boolean;
  created_at: ISODateString;
}

export interface OrganizationContract {
  id: UUID;
  name: string;
  slug: string;
  status: 'active' | 'suspended';
  created_at: ISODateString;
}

// CRM
export interface CustomerContract {
  id: UUID;
  organization_id: UUID;
  name: string;
  business: string;
  phone: string;
  email: string;
  city: string;
  status: 'active' | 'inactive';
  assigned_to_user_id?: number;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface LeadContract {
  id: UUID;
  organization_id: UUID;
  name: string;
  business?: string;
  phone: string;
  email?: string;
  service_code: string;
  source: string;
  status: 'new' | 'contacted' | 'qualified' | 'unqualified' | 'converted';
  assigned_to_user_id?: number;
  customer_id?: UUID;
  created_at: ISODateString;
}

// Statutory Applications
export type ApplicationStage =
  | 'draft'
  | 'intake_pending'
  | 'documents_pending'
  | 'processing'
  | 'requirements_in_review'
  | 'information_requested'
  | 'validation_failed'
  | 'ready_for_review'
  | 'approved'
  | 'payment_pending'
  | 'paid'
  | 'execution_queued'
  | 'execution_in_progress'
  | 'checkpoint_required'
  | 'outcome_pending_verification'
  | 'completed'
  | 'rejected'
  | 'cancelled'
  | 'failed_recoverable'
  | 'failed_manual_action_required'
  | 'submission_unknown';

export interface ApplicationContract {
  id: UUID;
  organization_id: UUID;
  application_number: string;
  customer_id: UUID;
  lead_id?: UUID;
  service_code: string;
  service_version: string;
  stage: ApplicationStage;
  assigned_to_user_id?: number;
  priority: 'low' | 'medium' | 'high';
  payment_status: 'pending' | 'paid' | 'failed' | 'not_required';
  revision: number;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// Requirements & Provenance
export type FieldVerificationState =
  | 'unverified'
  | 'candidate'
  | 'confirmed_by_customer'
  | 'verified_by_employee'
  | 'conflict'
  | 'rejected'
  | 'not_applicable';

export interface ApplicationFieldValueContract {
  id: UUID;
  application_id: UUID;
  field_key: string;
  value: unknown;
  verification_state: FieldVerificationState;
  revision: number;
  created_at: ISODateString;
  updated_at: ISODateString;
}

// Documents & Intelligence
export interface DocumentContract {
  id: UUID;
  application_id: UUID;
  original_filename: string;
  storage_key: string;
  mime_type: string;
  file_size: number;
  sha256_checksum: string;
  classification?: string;
  status: 'uploaded' | 'processing' | 'extracted' | 'accepted' | 'rejected';
  created_at: ISODateString;
}

export interface ExtractionCandidateContract {
  id: UUID;
  document_id: UUID;
  field_key: string;
  raw_value: string;
  normalized_value: string;
  confidence: number;
  page_number?: number;
  bounding_box?: Record<string, number>;
  status: 'candidate' | 'accepted' | 'rejected' | 'conflict';
  created_at: ISODateString;
}

// Review & Immutable Snapshots
export interface ApprovedSnapshotContract {
  id: UUID;
  application_id: UUID;
  snapshot_version: number;
  application_revision: number;
  service_version: string;
  canonical_json: Record<string, unknown>;
  sha256_hash: string;
  approved_by_user_id: number;
  approved_at: ISODateString;
}

// Workflow & Checkpoints
export interface WorkflowRunContract {
  id: UUID;
  application_id: UUID;
  approved_snapshot_id: UUID;
  status: 'queued' | 'running' | 'checkpoint_waiting' | 'completed' | 'failed' | 'unknown_outcome';
  current_step: string;
  retry_count: number;
  started_at: ISODateString;
  completed_at?: ISODateString;
}

export interface HumanCheckpointContract {
  id: UUID;
  workflow_run_id: UUID;
  checkpoint_type: 'captcha' | 'otp' | 'manual_review' | 'upload_required';
  instructions: string;
  assigned_to_user_id?: number;
  status: 'waiting' | 'completed' | 'expired';
  created_at: ISODateString;
  completed_at?: ISODateString;
}

