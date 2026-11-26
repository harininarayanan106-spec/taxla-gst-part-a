import { apiClient } from './api-client';
import { ENDPOINTS } from './endpoints';

export interface WorkflowStepOut {
  id: number;
  step_name: string;
  step_order: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'waiting_human';
  started_at?: string;
  completed_at?: string;
  output_payload?: Record<string, any>;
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
  checkpoint_type: 'otp' | 'captcha_and_otp' | 'pan_review' | string;
  required_action: string;
  instructions: string;
  status: 'waiting' | 'completed' | 'cancelled';
  completion_evidence?: {
    screenshot_b64?: string;
    captcha_image_b64?: string;
    // pan_review checkpoint evidence
    issues?: PanConsistencyIssue[];
    intended?: Record<string, string>;
    readback?: Record<string, string>;
    [key: string]: any;
  };
  created_at: string;
  completed_at?: string;
}

export interface WorkflowRunOut {
  id: number;
  run_reference: string;
  application_id: number;
  approved_snapshot_id: number;
  status: 'queued' | 'running' | 'waiting_human' | 'completed' | 'failed' | 'cancelled';
  current_step: string;
  mode?: 'mock' | 'live' | 'vercel_demo' | string;
  started_at: string;
  completed_at?: string;
  error_details?: Record<string, any>;
  steps: WorkflowStepOut[];
  checkpoints: HumanCheckpointOut[];
}

export interface StartWorkflowPayload {
  application_id: number;
  mode?: 'mock' | 'live' | 'vercel_demo';
}

export interface ResolveCheckpointPayload {
  otp?: string;
  captcha?: string;
  // pan_review checkpoint: confirm as-is, supply corrected values, or cancel
  action?: 'confirm' | 'cancel';
  pan?: string;
  pan_name?: string;
  dob?: string;
  org_type?: string;
}

export const workflowService = {
  async startWorkflow(appId: number, mode: 'mock' | 'live' | 'vercel_demo' = 'vercel_demo'): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.START(appId), {
      method: 'POST',
      body: JSON.stringify({ application_id: appId, mode }),
    });
  },

  // Resume from the already-open PAN-verified portal, skipping Aadhaar/OTP/PAN.
  async resumeWorkflow(appId: number, mode: 'mock' | 'live' | 'vercel_demo' = 'live'): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.RESUME(appId), {
      method: 'POST',
      body: JSON.stringify({ application_id: appId, mode }),
    });
  },

  async getWorkflowsByApplication(appId: number): Promise<WorkflowRunOut[]> {
    return apiClient<WorkflowRunOut[]>(ENDPOINTS.WORKFLOWS.BY_APPLICATION(appId), {
      method: 'GET',
    });
  },

  async cancelWorkflow(runId: number): Promise<WorkflowRunOut> {
    return apiClient<WorkflowRunOut>(ENDPOINTS.WORKFLOWS.CANCEL(runId), {
      method: 'POST',
    });
  },

  async getPendingCheckpoints(): Promise<HumanCheckpointOut[]> {
    return apiClient<HumanCheckpointOut[]>(ENDPOINTS.WORKFLOWS.PENDING_CHECKPOINTS, {
      method: 'GET',
    });
  },

  async resolveCheckpoint(checkpointId: number, payload: ResolveCheckpointPayload): Promise<HumanCheckpointOut> {
    return apiClient<HumanCheckpointOut>(ENDPOINTS.WORKFLOWS.RESOLVE_CHECKPOINT(checkpointId), {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
