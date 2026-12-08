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

/** Persistent browser on the filing display (noVNC). `manual` = operator has control. */
export interface BrowserDialogOut {
  type: string;
  text: string;
  at?: string;
}

export interface BrowserSessionOut {
  active: boolean;
  /** Manual launch accepted by the worker; the browser is still opening. */
  pending?: boolean;
  session_id?: string | null;
  mode?: 'automated' | 'manual' | null;
  status?: 'active' | 'idle' | null;
  application_id?: number | null;
  run_id?: number | null;
  created_at?: string | null;
  last_activity_at?: string | null;
  idle_timeout_seconds: number;
  browser_mode?: string | null;
  reason?: string | null;
  recent_dialogs: BrowserDialogOut[];
  same_organization: boolean;
}

export interface CompleteManualPayload {
  udyam_number?: string;
  notes?: string;
}

/** Server code returned (409) when a manual browser session holds the filing display. */
export const BROWSER_SESSION_ACTIVE = 'BROWSER_SESSION_ACTIVE';

/**
 * Manual control: the operator may click/type in the live view. True for a manual session, or
 * when a run stopped (failed / cancelled / outcome unknown) and its browser was kept open.
 */
export function isManualControl(session?: BrowserSessionOut | null, run?: Pick<WorkflowRunOut, 'id' | 'status'> | null): boolean {
  if (!session?.active) return false;
  if (session.mode === 'manual') return true;
  return !!run && session.run_id === run.id && ['failed', 'cancelled', 'outcome_unknown'].includes(run.status);
}

export const ACTIVE_STATUSES: RunStatus[] = ['queued', 'running', 'waiting_human'];
export const TERMINAL_STATUSES: RunStatus[] = ['completed', 'failed', 'cancelled', 'outcome_unknown'];

export const workflowService = {
  /** idempotencyKey: reuse the SAME key when retrying the same click (server replays instead of duplicating). */
  async startWorkflow(
    appId: number, mode: RunMode = 'live', idempotencyKey = newIdempotencyKey(), opts: { forceReplace?: boolean } = {},
  ): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.START(appId), {
      method: 'POST',
      body: JSON.stringify({ application_id: appId, mode }),
      idempotencyKey,
      params: opts.forceReplace ? { force_replace: true } : undefined,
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

  async retryWorkflow(runId: number, idempotencyKey = newIdempotencyKey(), opts: { forceReplace?: boolean } = {}): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.RETRY(runId), {
      method: 'POST',
      idempotencyKey,
      params: opts.forceReplace ? { force_replace: true } : undefined,
    });
  },

  /** Stop automation. keepBrowser (default) leaves Chromium open on the portal for manual takeover. */
  async cancelRun(runId: number, { keepBrowser = true }: { keepBrowser?: boolean } = {}): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.CANCEL(runId), {
      method: 'POST',
      params: { keep_browser: keepBrowser },
    });
  },

  /** Open the official Udyam portal in the filing browser (manual mode, no automation steps). */
  async startManualSession(applicationId: number, { forceReplace = false }: { forceReplace?: boolean } = {}): Promise<BrowserSessionOut> {
    return apiClient<BrowserSessionOut>(ENDPOINTS.WORKFLOWS.SESSIONS_MANUAL, {
      method: 'POST',
      body: JSON.stringify({ application_id: applicationId, force_replace: forceReplace }),
    });
  },

  async getActiveBrowserSession(filter: { applicationId?: number; runId?: number } = {}): Promise<BrowserSessionOut> {
    return apiClient<BrowserSessionOut>(ENDPOINTS.WORKFLOWS.SESSIONS_ACTIVE, {
      params: { application_id: filter.applicationId, run_id: filter.runId },
    });
  },

  async closeBrowserSession(sessionId?: string | null): Promise<{ closed: boolean; requested: number }> {
    return apiClient<{ closed: boolean; requested: number }>(ENDPOINTS.WORKFLOWS.SESSIONS_CLOSE, {
      method: 'POST',
      body: JSON.stringify(sessionId ? { session_id: sessionId } : {}),
    });
  },

  /**
   * Completely Close Automation: stops the Playwright run (no manual takeover) and closes the
   * portal browser of that application / run / session.
   */
  async terminateAutomation(target: { applicationId?: number; runId?: number; sessionId?: string | null }): Promise<{ run_cancelled: boolean; browsers_closed: number }> {
    return apiClient<{ run_cancelled: boolean; browsers_closed: number }>(ENDPOINTS.WORKFLOWS.SESSIONS_TERMINATE, {
      method: 'POST',
      body: JSON.stringify({
        application_id: target.applicationId,
        run_id: target.runId,
        session_id: target.sessionId || undefined,
      }),
    });
  },

  async completeRunManually(runId: number, payload: CompleteManualPayload = {}): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.COMPLETE_MANUAL(runId), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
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
