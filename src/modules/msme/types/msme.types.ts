export type ReadinessStatus = 'verified' | 'needs_review' | 'missing';

/** Computed server-side from configuration + live state (GET /msme/readiness). */
export interface MsmeReadinessItem {
  key: string;
  label: string;
  status: ReadinessStatus;
  detail?: string | null;
}
