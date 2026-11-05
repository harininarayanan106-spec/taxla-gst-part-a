import type { GstReadinessItem } from '../types/gst.types';

export const GST_READINESS_ITEMS: GstReadinessItem[] = [
  { label: 'GSTIN Application Workflow', status: 'verified' },
  { label: 'PAN & Aadhaar Verification Schema', status: 'verified' },
  { label: 'Business Address & Bank Proof Rules', status: 'verified' },
  { label: 'Jurisdiction Auto-Resolution (State/Central)', status: 'verified' },
  { label: 'HSN / SAC Code Catalog Mapping', status: 'verified' },
  { label: 'Aadhaar Authentication Gateway', status: 'verified' },
  { label: 'ARN Tracking & Notice Reconciliation', status: 'verified' },
  { label: 'GSTR-1 & 3B Return Prep Modules', status: 'planned' },
];

export const GST_STATUS_MAP: Record<string, 'success' | 'warning' | 'info'> = {
  verified: 'success',
  needs_review: 'warning',
  planned: 'info',
};

