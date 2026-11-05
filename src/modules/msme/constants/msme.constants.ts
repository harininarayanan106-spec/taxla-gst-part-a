import type { MsmeReadinessItem } from '../types/msme.types';

export const UDYAM_READINESS_ITEMS: MsmeReadinessItem[] = [
  { label: 'Requirements configuration', status: 'verified' },
  { label: 'Validation rules', status: 'verified' },
  { label: 'Document categories', status: 'verified' },
  { label: 'Review policy', status: 'verified' },
  { label: 'Workflow version (v2.1)', status: 'verified' },
  { label: 'Authorised execution route', status: 'verified' },
  { label: 'Human checkpoints configured', status: 'verified' },
  { label: 'Outcome verification', status: 'verified' },
  { label: 'Error recovery procedures', status: 'needs_review' },
  { label: 'Testing evidence', status: 'verified' },
];

export const MSME_STATUS_MAP: Record<string, 'success' | 'warning' | 'info'> = {
  verified: 'success',
  needs_review: 'warning',
  planned: 'info',
};

