/**
 * Public (link token) document upload. Like public-requirements.service: plain fetch, no auth header,
 * no token refresh, no redirect to /login. Responses never contain extracted values.
 */
import { API_BASE_URL } from './endpoints';
import { PublicLinkError } from './public-requirements.service';

export interface PublicDocument {
  id: number;
  filename: string;
  size: number;
  document_type: string | null;
  status: string;
  uploaded_at: string | null;
}

export interface PublicDocumentList {
  documents: PublicDocument[];
  max_documents: number;
  max_file_mb: number;
}

export interface PublicUploadResult {
  documents: PublicDocument[];
  errors: { filename: string; error: string }[];
}

const url = (token: string) => `${API_BASE_URL}/public/requirements/${encodeURIComponent(token)}/documents`;

async function parse<T>(resp: Response): Promise<T> {
  if (!resp.ok) {
    let detail = 'Something went wrong. Please try again.';
    try {
      const body = await resp.json();
      if (typeof body?.detail === 'string') detail = body.detail;
      else if (body?.detail?.message) {
        const errs = (body.detail.errors ?? []) as { filename: string; error: string }[];
        detail = [body.detail.message, ...errs.map(e => `${e.filename}: ${e.error}`)].join(' ');
      }
    } catch { /* non-JSON error */ }
    if (resp.status === 413) detail = 'The file is too large. Please upload files up to 10 MB.';
    throw new PublicLinkError(detail, resp.status);
  }
  return resp.json() as Promise<T>;
}

export const publicDocumentsApi = {
  list: async (token: string) =>
    parse<PublicDocumentList>(await fetch(url(token), { headers: { Accept: 'application/json' } })),
  upload: async (token: string, files: File[]) => {
    const form = new FormData();
    files.forEach(f => form.append('files', f));
    return parse<PublicUploadResult>(await fetch(url(token), { method: 'POST', body: form, headers: { Accept: 'application/json' } }));
  },
};
