import { TaxlaApiError, type ApiErrorEnvelope } from './types';
import { API_BASE_URL } from './endpoints';
import {
  buildHeaders,
  getAuthToken,
  getRefreshToken,
  setAuthToken,
  setRefreshToken,
} from './interceptors';

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  idempotencyKey?: string;
  /** Send the body as-is (FormData uploads) instead of JSON. */
  rawBody?: boolean;
}

/**
 * A protected endpoint rejected us and the refresh token could not renew the session.
 * Drop the stale session and send the operator to /login, remembering the page to return to.
 */
function redirectToLogin(): void {
  if (typeof window === 'undefined' || window.location.pathname === '/login') return;
  setAuthToken(null);
  setRefreshToken(null);
  localStorage.removeItem('taxla_user_session'); // AUTH_STORAGE_KEYS.USER
  const next = window.location.pathname + window.location.search;
  window.location.assign(`/login?next=${encodeURIComponent(next)}`);
}

let refreshInFlight: Promise<boolean> | null = null;

/** Single-flight refresh: concurrent 401s share one /auth/refresh call. */
export async function tryRefreshSession(): Promise<boolean> {
  const rt = getRefreshToken();
  if (!rt) return false;
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const resp = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: rt }),
        });
        if (!resp.ok) return false;
        const data = await resp.json();
        if (!data?.token) return false;
        setAuthToken(data.token);
        setRefreshToken(data.refresh_token ?? null);
        return true;
      } catch {
        return false;
      } finally {
        setTimeout(() => { refreshInFlight = null; }, 0);
      }
    })();
  }
  return refreshInFlight;
}

/** Normalises both TAXLA envelopes ({code,message}) and FastAPI errors ({detail: ...}). */
function parseError(body: any): { code: string; message: string; details?: any; requestId?: string } {
  if (!body) return { code: 'HTTP_ERROR', message: '' };
  if (body.code || body.message) {
    return { code: body.code || 'HTTP_ERROR', message: body.message || '', details: body.details, requestId: body.request_id };
  }
  const d = body.detail;
  if (typeof d === 'string') return { code: 'HTTP_ERROR', message: d };
  if (Array.isArray(d)) {
    return { code: 'VALIDATION_ERROR', message: d.map((e: any) => e?.msg).filter(Boolean).join('; '), details: d };
  }
  if (d && typeof d === 'object') {
    return { code: d.code || 'HTTP_ERROR', message: d.message || JSON.stringify(d), details: d };
  }
  return { code: 'HTTP_ERROR', message: '' };
}

function buildUrl(endpoint: string, params?: RequestOptions['params']): string {
  let url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) searchParams.append(key, String(value));
    });
    const qs = searchParams.toString();
    if (qs) url += (url.includes('?') ? '&' : '?') + qs;
  }
  return url;
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, idempotencyKey, rawBody, headers = {}, ...customConfig } = options;
  const url = buildUrl(endpoint, params);
  const isAuthEndpoint = endpoint.replace(/^\//, '').startsWith('auth/');

  const send = async () => {
    const reqHeaders = buildHeaders(headers, !rawBody);
    if (idempotencyKey) reqHeaders['Idempotency-Key'] = idempotencyKey;
    return { response: await fetch(url, { ...customConfig, headers: reqHeaders }), reqHeaders };
  };

  try {
    let { response, reqHeaders } = await send();

    if (response.status === 401 && !isAuthEndpoint) {
      if (await tryRefreshSession()) {
        ({ response, reqHeaders } = await send());
      }
      if (response.status === 401) redirectToLogin();
    }

    if (!response.ok) {
      let body: ApiErrorEnvelope | any = null;
      try {
        body = await response.json();
      } catch {
        // non-JSON error body
      }
      const err = parseError(body);
      throw new TaxlaApiError(
        response.status,
        err.code,
        err.message || (response.status === 403
          ? 'You do not have permission to perform this action.'
          : `Request failed with status ${response.status}`),
        err.details,
        err.requestId || reqHeaders['X-Request-ID'],
      );
    }

    if (response.status === 204) return {} as T;
    return await response.json();
  } catch (error) {
    if (error instanceof TaxlaApiError) throw error;
    throw new TaxlaApiError(0, 'NETWORK_ERROR', error instanceof Error ? error.message : 'Unknown network error');
  }
}

/** Authenticated binary fetch (artifacts, certificate PDFs, document files) -> Blob. */
export async function apiBlob(endpoint: string): Promise<Blob> {
  const url = buildUrl(endpoint);
  let resp = await fetch(url, { headers: buildHeaders({}, false) });
  if (resp.status === 401 && (await tryRefreshSession())) {
    resp = await fetch(url, { headers: buildHeaders({}, false) });
  }
  if (!resp.ok) {
    let body: any = null;
    try { body = await resp.json(); } catch { /* binary */ }
    const err = parseError(body);
    throw new TaxlaApiError(resp.status, err.code, err.message || `Download failed (${resp.status})`);
  }
  return resp.blob();
}

export { setAuthToken, getAuthToken };
export default apiClient;
