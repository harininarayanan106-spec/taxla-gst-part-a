import { useEffect, useState } from 'react';
import { apiBlob } from '@/services/api/api-client';

/**
 * Artifacts (screenshots, captcha images, certificates) are served by authenticated API
 * endpoints, so a plain <img src> cannot load them. This fetches with the bearer token and
 * exposes a revocable object URL.
 */
export function useAuthedObjectUrl(endpoint: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!endpoint) {
      setUrl(null);
      return;
    }
    let revoked = false;
    let objectUrl: string | null = null;
    setError(null);
    apiBlob(endpoint)
      .then(blob => {
        if (revoked) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch(err => !revoked && setError(err?.message || 'Could not load file'));
    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [endpoint]);

  return { url, error };
}

/** Trigger a browser download of an authenticated file. */
export async function downloadAuthed(endpoint: string, filename: string): Promise<void> {
  const blob = await apiBlob(endpoint);
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
