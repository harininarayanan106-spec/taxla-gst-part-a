/** Plain-language explanation + operator action for each backend error code (app/modules/workflows/errors.py). */
export const ERROR_CODE_HELP: Record<string, { title: string; action: string; retryable: boolean }> = {
  PORTAL_UNREACHABLE: { title: 'Udyam portal could not be reached', action: 'Check the portal status / network, then retry.', retryable: true },
  PORTAL_TIMEOUT: { title: 'The portal was too slow to respond', action: 'Retry; if it repeats, try outside peak hours.', retryable: true },
  SELECTOR_NOT_FOUND: { title: 'A portal control was not found', action: 'The portal layout may have changed — inform the automation admin before retrying.', retryable: false },
  PORTAL_VALIDATION_ERROR: { title: 'The portal rejected a value', action: 'Correct the application data shown in the error, then retry.', retryable: true },
  OTP_INVALID: { title: 'The OTP was rejected', action: 'Retry and ask the entrepreneur for the latest OTP.', retryable: true },
  OTP_EXPIRED: { title: 'The checkpoint timed out', action: 'Retry when the entrepreneur is available to share the OTP.', retryable: true },
  CAPTCHA_INVALID: { title: 'The captcha was rejected', action: 'Retry and type the captcha exactly as shown.', retryable: true },
  PAN_MISMATCH: { title: 'PAN details do not match', action: 'Correct PAN / name / DOB in the application, then retry.', retryable: true },
  PAN_NOT_FOUND: { title: 'PAN not found or PAN section missing', action: 'Verify the PAN with the entrepreneur; check the portal step.', retryable: true },
  DUPLICATE_REGISTRATION: { title: 'Already registered on Udyam', action: 'Do not file again. Use the Udyam update flow for this enterprise.', retryable: false },
  BANK_DETAILS_INVALID: { title: 'Bank details were rejected', action: 'Correct the IFSC / account number, then retry.', retryable: true },
  UNEXPECTED_DIALOG: { title: 'The portal showed an unexpected prompt', action: 'Review the dialog text in the error; it was NOT confirmed.', retryable: true },
  URN_NOT_FOUND: { title: 'Registration number was not shown', action: 'Check the portal before doing anything else — do not resubmit.', retryable: false },
  WORKER_LOST: { title: 'The automation process stopped', action: 'The browser session is lost. Retry the run (Aadhaar OTP needed again).', retryable: true },
  CANCELLED: { title: 'Cancelled by an operator', action: 'Start a new run when ready.', retryable: true },
  UNKNOWN: { title: 'Unexpected error', action: 'Review the screenshot and message; contact support if it repeats.', retryable: true },
};

export function errorHelp(code?: string | null) {
  return ERROR_CODE_HELP[code || 'UNKNOWN'] || ERROR_CODE_HELP.UNKNOWN;
}

export const RUN_STATUS_BADGE: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
  queued: 'neutral',
  running: 'info',
  waiting_human: 'warning',
  completed: 'success',
  failed: 'error',
  cancelled: 'neutral',
  outcome_unknown: 'warning',
};

export const RUN_STATUS_LABEL: Record<string, string> = {
  queued: 'Queued',
  running: 'Running',
  waiting_human: 'Waiting for operator',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
  outcome_unknown: 'Outcome unknown — reconcile',
};
