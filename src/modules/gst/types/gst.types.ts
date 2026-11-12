export type GstReadinessStatus = 'verified' | 'needs_review' | 'planned';

export interface GstReadinessItem {
  label: string;
  status: GstReadinessStatus;
}

export type GstSchemeType =
  | 'regular'
  | 'composition'
  | 'casual_taxable'
  | 'non_resident';

export interface GstRegistration {
  id: number;
  arnNumber?: string;
  legalName: string;
  tradeName: string;
  pan: string;
  stateCode: string;
  scheme: GstSchemeType;
  status:
    | 'draft'
    | 'arn_generated'
    | 'field_visit_pending'
    | 'clarification_requested'
    | 'approved'
    | 'rejected';
  submittedAt?: string;
}