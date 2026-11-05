/**
 * Standard TAXLA API Envelope and Error Types
 * Conforms to Part E (Section 25) of TAXLA Master Specification
 */

export interface ApiResponse<T> {
  data: T;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    [key: string]: unknown;
  };
}

export interface ApiErrorDetail {
  field?: string;
  issue: string;
  [key: string]: unknown;
}

export interface ApiErrorEnvelope {
  code: string;
  message: string;
  details?: ApiErrorDetail[] | Record<string, unknown>;
  request_id?: string;
}

export class TaxlaApiError extends Error {
  public readonly code: string;
  public readonly details?: ApiErrorDetail[] | Record<string, unknown>;
  public readonly requestId?: string;
  public readonly statusCode: number;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: ApiErrorDetail[] | Record<string, unknown>,
    requestId?: string
  ) {
    super(message);
    this.name = 'TaxlaApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

