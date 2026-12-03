import { apiClient } from './api-client';
import { ENDPOINTS } from './endpoints';
import { newIdempotencyKey } from './interceptors';

export type RunStatus =
  | 'queued' | 'running' | 'waiting_human' | 'completed' | 'failed' | 'cancelled' | 'outcome_unknown';
/** Official Udyam portal only (mock/demo portals removed 2026-12-03). */
export type RunMode = 'live';

export interface WorkflowStepOut {
  id: number;
  step_name: string;
  step_order: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'waiting_human' | 'cancelled' | 'skipped';
  started_at?: string;
  completed_at?: string;
  output_payload?: Record<string, any>;
  error_details?: Record<string, any> | null;
}

export interface PanConsistencyIssue {
  field: string;
  kind: string;
  intended: string;
  actual: string;
  message: string;
}

export interface HumanCheckpointOut {
  id: number;
  workflow_run_id: number;
  checkpoint_type: 'otp' | 'captcha_and_otp' | 'pan_review' | 'verify_captcha' | string;
  required_action: string;
  instructions: string;
  status: 'waiting' | 'completed' | 'cancelled' | 'expired';
  completion_evidence?: {
    /** Images are stored as artifacts (fetch via ARTIFACT endpoint) — never inline base64. */
    screenshot_artifact_id?: number;
    captcha_image_artifact_id?: number;
    issues?: PanConsistencyIssue[];
    intended?: Record<string, string>;
    readback?: Record<string, string>;
    [key: string]: any;
  };
  assigned_to_user_id?: number | null;
  sla_seconds?: number;
  expires_at?: string | null;
  created_at: string;
  completed_at?: string;
}

export interface WorkflowRunOut {
  id: number;
  run_reference: string;
  application_id: number;
  approved_snapshot_id: number;
  status: RunStatus;
  current_step: string;
  mode?: RunMode | string;
  priority?: number;
  retry_count?: number;
  started_at: string;
  completed_at?: string;
  queued_at?: string | null;
  heartbeat_at?: string | null;
  final_submit_clicked_at?: string | null;
  started_by_user_id?: number | null;
  worker_id?: string | null;
  error_details?: Record<string, any>;
  steps: WorkflowStepOut[];
  checkpoints: HumanCheckpointOut[];
}

export interface WorkflowRunEventOut {
  id: number;
  workflow_run_id: number;
  seq: number;
  event_type: string;
  step_order?: number | null;
  actor_user_id?: number | null;
  payload: Record<string, any>;
  created_at: string;
}

export interface ResolveCheckpointPayload {
  otp?: string;
  captcha?: string;
  action?: 'confirm' | 'cancel';
  pan?: string;
  pan_name?: string;
  dob?: string;
  org_type?: string;
}

/** Client-side mirror of the server's checkpoint validation (server remains authoritative). */
export function validateCheckpointInput(type: string, p: ResolveCheckpointPayload): string | null {
  if (type === 'otp' && !/^\d{6}$/.test(p.otp ?? '')) return 'Enter the 6-digit OTP.';
  if (type === 'captcha_and_otp') {
    if (!/^\d{6}$/.test(p.otp ?? '')) return 'Enter the 6-digit final submission OTP.';
    if (!/^[A-Za-z0-9]{4,8}$/.test(p.captcha ?? '')) return 'Enter the captcha text (4–8 letters/digits).';
  }
  if (type === 'verify_captcha' && !/^[A-Za-z0-9]{4,8}$/.test(p.captcha ?? '')) return 'Enter the captcha text.';
  if (type === 'pan_review') {
    if (p.action !== 'confirm' && p.action !== 'cancel') return 'Choose confirm or cancel.';
    if (p.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(p.pan.toUpperCase())) return 'PAN must look like ABCDE1234F.';
    if (p.dob && !/^\d{2}\/\d{2}\/\d{4}$/.test(p.dob)) return 'Date must be DD/MM/YYYY.';
  }
  return null;
}

export const ACTIVE_STATUSES: RunStatus[] = ['queued', 'running', 'waiting_human'];
export const TERMINAL_STATUSES: RunStatus[] = ['completed', 'failed', 'cancelled', 'outcome_unknown'];

export const workflowService = {
  /** idempotencyKey: reuse the SAME key when retrying the same click (server replays instead of duplicating). */
  async startWorkflow(appId: number, mode: RunMode = 'live', idempotencyKey = newIdempotencyKey()): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.START(appId), {
      method: 'POST',
      body: JSON.stringify({ application_id: appId, mode }),
      idempotencyKey,
    });
  },

  // Resume from the already-open PAN-verified portal (desktop browser mode only).
  async resumeWorkflow(appId: number, mode: RunMode = 'live', idempotencyKey = newIdempotencyKey()): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.RESUME(appId), {
      method: 'POST',
      body: JSON.stringify({ application_id: appId, mode }),
      idempotencyKey,
    });
  },

  async getWorkflowsByApplication(appId: number): Promise<WorkflowRunOut[]> {
    return apiClient<WorkflowRunOut[]>(ENDPOINTS.WORKFLOWS.BY_APPLICATION(appId), { method: 'GET' });
  },

  async listRuns(statuses?: RunStatus[], limit = 100): Promise<WorkflowRunOut[]> {
    return apiClient<WorkflowRunOut[]>(ENDPOINTS.WORKFLOWS.RUNS, {
      params: { status: statuses?.join(','), limit },
    });
  },

  async getRun(runId: number): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.RUN(runId));
  },

  async getRunEvents(runId: number, afterSeq = 0): Promise<WorkflowRunEventOut[]> {
    return apiClient<WorkflowRunEventOut[]>(ENDPOINTS.WORKFLOWS.EVENTS(runId), { params: { after_seq: afterSeq } });
  },

  async cancelWorkflow(runId: number): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.CANCEL(runId), { method: 'POST' });
  },

  async retryWorkflow(runId: number, idempotencyKey = newIdempotencyKey()): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.RETRY(runId), { method: 'POST', idempotencyKey });
  },

  async reconcileRun(runId: number, resolution: 'registered' | 'not_registered', urn?: string): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.RECONCILE(runId), {
      method: 'POST',
      body: JSON.stringify({ resolution, urn }),
    });
  },

  async getPendingCheckpoints(): Promise<HumanCheckpointOut[]> {
    return apiClient<HumanCheckpointOut[]>(ENDPOINTS.WORKFLOWS.PENDING_CHECKPOINTS, { method: 'GET' });
  },

  async resolveCheckpoint(checkpointId: number, payload: ResolveCheckpointPayload): Promise<HumanCheckpointOut> {
    return apiClient<HumanCheckpointOut>(ENDPOINTS.WORKFLOWS.RESOLVE_CHECKPOINT(checkpointId), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
