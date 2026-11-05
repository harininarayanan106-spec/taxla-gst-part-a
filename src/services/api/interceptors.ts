let authToken: string | null = localStorage.getItem('taxla_auth_token');

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    localStorage.setItem('taxla_auth_token', token);
  } else {
    localStorage.removeItem('taxla_auth_token');
  }
};

export const getAuthToken = (): string | null => authToken;

export function buildHeaders(customHeaders: HeadersInit = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Request-ID': crypto.randomUUID(),
    ...(customHeaders as Record<string, string>),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  return headers;
}

