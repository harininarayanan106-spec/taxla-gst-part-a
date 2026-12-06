/** Document auto-fill API (DocExtract engine): merged review view, guarded apply, provenance, page previews. */
import apiClient from './api-client';
import { ENDPOINTS } from './endpoints';
import { TaxlaApiError } from './types';

export type Band = 'high' | 'medium' | 'low';
export type FieldState = 'new' | 'same' | 'differs' | 'conflict' | 'invalid';
/** Normalised [x0, y0, x1, y1] on the page, 0..1. */
export type BBox = [number, number, number, number];

export interface AutofillCandidate {
  id: number;
  document_id: number;
  document_name: string;
  doc_type: string | null;
  field_key: string;
  value: string;
  confidence: number;
  band: Band;
  page: number | null;
  bbox: BBox | null;
  issue: string | null;
  warning: string | null;
  status: string;
  client_upload: boolean;
}

export interface AutofillField {
  field_key: string;
  state: FieldState;
  conflict: boolean;
  best: AutofillCandidate;
  candidates: AutofillCandidate[];
  current: {
    value: unknown;
    has_value: boolean;
    human_entered: boolean;
    verification_state: string | null;
    source_document_id: number | null;
  };
}

export interface AutofillDocument {
  id: number;
  name: string;
  doc_type: string | null;
  status: string;
  client_upload: boolean;
}

export interface AutofillView {
  application_id: number;
  threshold: number;
  documents: AutofillDocument[];
  fields: AutofillField[];
  warnings: { field_key: string; message: string }[];
  processing: boolean;
}

export interface AcceptHighResult {
  applied: string[];
  skipped: { field_key: string; reason: string }[];
}

export interface FieldSource {
  source_type: string | null;
  document_id: number | null;
  document_name: string | null;
  doc_type: string | null;
  page: number | null;
  bbox: BBox | null;
  confidence: number | null;
  verification_state: string | null;
  human_edited: boolean;
  attention: 'conflict' | 'differs' | null;
}

export interface ExtractionStatus {
  document_id: number;
  status: string;
  doc_type: string | null;
  type_confidence: number | null;
  run: null | {
    id: number;
    status: string;
    provider: string;
    ocr_engine: string;
    error: string | null;
    pages: number | null;
    warnings: string[];
    timings_ms: Record<string, number>;
    completed_at: string | null;
  };
  candidates: AutofillCandidate[];
}

export const autofillService = {
  view: (appId: number) => apiClient<AutofillView>(ENDPOINTS.AUTOFILL.VIEW(appId)),
  acceptHigh: (appId: number) => apiClient<AcceptHighResult>(ENDPOINTS.AUTOFILL.ACCEPT_HIGH(appId), { method: 'POST' }),
  /** Fill every empty form field that has a clean document value (high or medium confidence). Never overwrites. */
  applyToForm: (appId: number, includeMedium = true) =>
    apiClient<AcceptHighResult>(ENDPOINTS.AUTOFILL.APPLY_TO_FORM(appId), {
      method: 'POST', body: JSON.stringify({ include_medium: includeMedium }),
    }),
  apply: (candidateId: number, force = false) =>
    apiClient<{ field_key: string; status: string }>(ENDPOINTS.AUTOFILL.APPLY(candidateId), {
      method: 'POST', body: JSON.stringify({ force }),
    }),
  reject: (candidateId: number) => apiClient(ENDPOINTS.AUTOFILL.REJECT(candidateId), { method: 'POST' }),
  sources: (appId: number) => apiClient<Record<string, FieldSource>>(ENDPOINTS.AUTOFILL.SOURCES(appId)),
  extraction: (docId: number) => apiClient<ExtractionStatus>(ENDPOINTS.AUTOFILL.EXTRACTION(docId)),
  pageUrl: (docId: number, page: number) => ENDPOINTS.AUTOFILL.PAGE(docId, page),
};

/** 409 from apply: the user may confirm and retry with force (human-entered value, failed validation). */
export function needsConfirmation(err: unknown): { code: string; message: string } | null {
  if (err instanceof TaxlaApiError && err.statusCode === 409 && ['human_entered', 'invalid'].includes(err.code)) {
    return { code: err.code, message: err.message };
  }
  return null;
}

export const DOC_TYPE_LABEL: Record<string, string> = {
  aadhaar: 'Aadhaar', pan_card: 'PAN card', bank_proof: 'Bank proof', gst_certificate: 'GST certificate',
  itr_acknowledgement: 'ITR acknowledgement', incorporation_document: 'Incorporation document',
  address_proof: 'Address proof', rent_agreement: 'Rent agreement', uam_certificate: 'Udyog Aadhaar (UAM)',
  other: 'Other document',
};

export const docTypeLabel = (t?: string | null): string =>
  t ? DOC_TYPE_LABEL[t] ?? t.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()) : 'Type not detected yet';

export const pct = (c: number | null | undefined): string => `${Math.round((c ?? 0) * 100)}%`;
