const TOKEN_KEY = 'taxla_auth_token';
const REFRESH_KEY = 'taxla_refresh_token';

let authToken: string | null = localStorage.getItem(TOKEN_KEY);
let refreshToken: string | null = localStorage.getItem(REFRESH_KEY);

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const getAuthToken = (): string | null => authToken;

export const setRefreshToken = (token: string | null) => {
  refreshToken = token;
  if (token) {
    localStorage.setItem(REFRESH_KEY, token);
  } else {
    localStorage.removeItem(REFRESH_KEY);
  }
};

export const getRefreshToken = (): string | null => refreshToken;

export interface TokenClaims {
  sub?: string;
  role?: string;
  org_id?: number;
  permissions?: string[];
  exp?: number;
}

/**
 * Decode (NOT verify) the access-token payload. Used only for UI gating — the API
 * re-checks every permission server-side.
 */
export function getTokenClaims(): TokenClaims {
  if (!authToken) return {};
  try {
    const part = authToken.split('.')[1];
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decodeURIComponent(escape(json))) as TokenClaims;
  } catch {
    return {};
  }
}

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const newIdempotencyKey = generateUUID;

export function buildHeaders(customHeaders: HeadersInit = {}, json = true): Record<string, string> {
  const headers: Record<string, string> = {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    'X-Request-ID': generateUUID(),
    ...(customHeaders as Record<string, string>),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  return headers;
}
