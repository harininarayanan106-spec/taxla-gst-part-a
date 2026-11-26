import { TaxlaApiError, type ApiErrorEnvelope } from './types';
import { API_BASE_URL } from './endpoints';
import { buildHeaders, setAuthToken, getAuthToken } from './interceptors';

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  idempotencyKey?: string;
}

/**
 * A protected endpoint rejected us (no token, or an expired one). Drop the stale
 * session and send the operator to /login, remembering the page to return to.
 */
function redirectToLogin(): void {
  if (typeof window === 'undefined' || window.location.pathname === '/login') return;
  setAuthToken(null);
  localStorage.removeItem('taxla_user_session'); // AUTH_STORAGE_KEYS.USER
  const next = window.location.pathname + window.location.search;
  window.location.assign(`/login?next=${encodeURIComponent(next)}`);
}

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, idempotencyKey, headers = {}, ...customConfig } = options;

  let url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const reqHeaders = buildHeaders(headers);
  if (idempotencyKey) {
    reqHeaders['Idempotency-Key'] = idempotencyKey;
  }

  const config: RequestInit = {
    ...customConfig,
    headers: reqHeaders,
  };

  try {
    const response = await fetch(url, config);

    if (response.status === 401 && !endpoint.replace(/^\//, '').startsWith('auth/')) {
      redirectToLogin();
    }

    if (!response.ok) {
      let errorData: ApiErrorEnvelope | null = null;
      try {
        errorData = await response.json();
      } catch {
        // Fallback if response is not JSON
      }

      throw new TaxlaApiError(
        response.status,
        errorData?.code || 'HTTP_ERROR',
        errorData?.message || `Request failed with status ${response.status}`,
        errorData?.details,
        errorData?.request_id || reqHeaders['X-Request-ID']
      );
    }

    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof TaxlaApiError) {
      throw error;
    }
    throw new TaxlaApiError(
      0,
      'NETWORK_ERROR',
      error instanceof Error ? error.message : 'Unknown network error',
      undefined,
      reqHeaders['X-Request-ID']
    );
  }
}

export { setAuthToken, getAuthToken };
export default apiClient;

