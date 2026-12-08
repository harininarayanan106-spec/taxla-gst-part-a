/**
 * Application Feature Flags Configuration
 *
 * Set flags to `true` to enable or `false` to hide features across the application.
 *
 * When flags are false:
 * - The respective items are hidden from the sidebar navigation.
 * - The routes safely redirect to fallback pages.
 * - Associated in-app action buttons and links are hidden or redirected.
 *
 * To re-enable any feature at any time, simply change its flag to true.
 */
export const FEATURE_FLAGS = {
  // WhatsApp Inbox & WhatsApp Automation (/inbox, /whatsapp-automation)
  ENABLE_WHATSAPP: false,

  // MSME / Udyam Registration Service Configuration & Readiness (/services/udyam)
  ENABLE_MSME_UDYAM: true,

  // Document Extraction Field Mapping Configuration (/services/field-mapping)
  ENABLE_FIELD_MAPPING: false,

  // Document Processing Queue (/documents/queue)
  ENABLE_PROCESSING_QUEUE: false,

  // Operational Reports (/reports)
  ENABLE_REPORTS: false,

  // Statutory fee payment verification — the "Statutory fee payment verified"
  // row in the Statutory Approval Readiness Checklist (application workspace).
  // Set to true to re-enable the payment check in the readiness checklist.
  ENABLE_PAYMENT_VERIFICATION: false,

  // Temporarily hidden pages. Sidebar item is removed and the page URL redirects to the dashboard.
  // Routes and components are untouched - set a flag back to true to restore the page.
  ENABLE_LEADS: false,              // Leads              (/leads)
  ENABLE_FOLLOW_UPS: false,         // Follow-ups         (/follow-ups)
  ENABLE_DOCUMENT_LIBRARY: false,   // Document Library   (/documents)
  ENABLE_CHECKPOINT_INBOX: false,   // Checkpoint Inbox   (/workflows/checkpoints)
  ENABLE_INTEGRATIONS: false,       // Integrations       (/admin/integrations)
} as const;

export const ENABLE_WHATSAPP: boolean = FEATURE_FLAGS.ENABLE_WHATSAPP;
export const ENABLE_MSME_UDYAM: boolean = FEATURE_FLAGS.ENABLE_MSME_UDYAM;
export const ENABLE_FIELD_MAPPING: boolean = FEATURE_FLAGS.ENABLE_FIELD_MAPPING;
export const ENABLE_PROCESSING_QUEUE: boolean = FEATURE_FLAGS.ENABLE_PROCESSING_QUEUE;
export const ENABLE_REPORTS: boolean = FEATURE_FLAGS.ENABLE_REPORTS;
export const ENABLE_PAYMENT_VERIFICATION: boolean = FEATURE_FLAGS.ENABLE_PAYMENT_VERIFICATION;
export const ENABLE_LEADS: boolean = FEATURE_FLAGS.ENABLE_LEADS;
export const ENABLE_FOLLOW_UPS: boolean = FEATURE_FLAGS.ENABLE_FOLLOW_UPS;
export const ENABLE_DOCUMENT_LIBRARY: boolean = FEATURE_FLAGS.ENABLE_DOCUMENT_LIBRARY;
export const ENABLE_CHECKPOINT_INBOX: boolean = FEATURE_FLAGS.ENABLE_CHECKPOINT_INBOX;
export const ENABLE_INTEGRATIONS: boolean = FEATURE_FLAGS.ENABLE_INTEGRATIONS;

/**
 * Live view of the filing bot's browser (noVNC served by the backend container on port 6080).
 * Override with VITE_LIVE_VIEW_URL when the live view is hosted elsewhere.
 */
export const LIVE_VIEW_URL: string =
  (import.meta.env.VITE_LIVE_VIEW_URL as string | undefined) ||
  `http://${window.location.hostname}:6080/vnc.html?autoconnect=true&resize=scale&reconnect=true`;

/**
 * Live-view URL with noVNC's `view_only` flag. View-only while automation drives the browser (so a
 * stray click cannot disturb Playwright); interactive during manual takeover.
 */
export function liveViewUrl({ viewOnly = false }: { viewOnly?: boolean } = {}): string {
  const sep = LIVE_VIEW_URL.includes('?') ? '&' : '?';
  return `${LIVE_VIEW_URL}${sep}view_only=${viewOnly ? 'true' : 'false'}`;
}

/** Open (or bring back) the live-view window. One window is reused for all clicks. */
export function openLiveView(viewOnly = false): void {
  const w = window.open(liveViewUrl({ viewOnly }), 'taxla-live-view');
  w?.focus();
}
