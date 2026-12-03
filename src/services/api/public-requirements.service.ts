/**
 * Client-facing requirements form API (no login).
 *
 * Deliberately does NOT use apiClient: no auth header, no token refresh, and no redirect to
 * /login on 401/404 - the client only ever has the link token.
 */
import { API_BASE_URL } from './endpoints';
import type { CompletenessInfo, RequirementDefinition } from './requirements.service';
import apiClient from './api-client';

export interface PublicRequirementsData {
  application_number: string;
  expires_at: string;
  submitted_at: string | null;
  submit_count: number;
  definitions: RequirementDefinition[];
  values: Record<string, any>;
  completeness: CompletenessInfo;
}

export interface ClientLinkStatus {
  exists: boolean;
  is_expired: boolean;
  token: string | null;
  url: string | null;
  created_at: string | null;
  expires_at: string | null;
  first_opened_at: string | null;
  last_saved_at: string | null;
  submitted_at: string | null;
  submit_count: number;
}

export class PublicLinkError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function publicFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const resp = await fetch(`${API_BASE_URL}/public/requirements/${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  });
  if (!resp.ok) {
    let detail = 'Something went wrong. Please try again.';
    try {
      const body = await resp.json();
      if (typeof body?.detail === 'string') detail = body.detail;
    } catch { /* non-JSON error */ }
    throw new PublicLinkError(detail, resp.status);
  }
  return resp.json() as Promise<T>;
}

export const publicRequirementsApi = {
  get: (token: string) => publicFetch<PublicRequirementsData>(encodeURIComponent(token)),
  save: (token: string, values: Record<string, any>) =>
    publicFetch<PublicRequirementsData>(encodeURIComponent(token), {
      method: 'PUT',
      body: JSON.stringify({ values }),
    }),
  submit: (token: string) =>
    publicFetch<{ submitted_at: string; submit_count: number }>(`${encodeURIComponent(token)}/submit`, {
      method: 'POST',
    }),
};

/** Staff-side (logged in) management of an application's client link. */
export const clientLinkApi = {
  get: (appId: number) => apiClient<ClientLinkStatus>(`/applications/${appId}/client-link`),
  create: (appId: number) => apiClient<ClientLinkStatus>(`/applications/${appId}/client-link`, { method: 'POST' }),
  revoke: (appId: number) => apiClient<void>(`/applications/${appId}/client-link`, { method: 'DELETE' }),
};

/** Absolute link to give the client. Backend URL wins; else VITE_PUBLIC_BASE_URL; else this origin. */
export function clientLinkUrl(link: ClientLinkStatus): string | null {
  if (!link.token) return null;
  if (link.url) return link.url;
  const base = (import.meta.env.VITE_PUBLIC_BASE_URL || window.location.origin).replace(/\/$/, '');
  return `${base}/public/requirements/${link.token}`;
}
