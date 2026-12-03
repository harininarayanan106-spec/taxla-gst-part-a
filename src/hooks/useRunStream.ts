import { useEffect, useRef } from 'react';
import { API_BASE_URL } from '@/services/api/endpoints';
import { buildHeaders } from '@/services/api/interceptors';
import { tryRefreshSession } from '@/services/api/api-client';

export interface RunStreamEvent {
  id: number;
  run_id: number;
  seq: number;
  type: string;
  step_order?: number | null;
  payload: Record<string, any>;
  at: string;
}

/**
 * Live run events over Server-Sent Events (fetch-based so the bearer token is sent).
 * Reconnects with backoff and resumes from the last event id. Callers should keep a
 * slow polling fallback; this hook only makes updates near-instant.
 */
export function useRunStream(onEvent: (ev: RunStreamEvent) => void, enabled = true) {
  const handler = useRef(onEvent);
  handler.current = onEvent;

  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let lastId = 0;
    let controller: AbortController | null = null;
    let backoff = 1000;

    const connect = async () => {
      while (!stopped) {
        controller = new AbortController();
        try {
          const resp = await fetch(`${API_BASE_URL}/workflows/stream?after_id=${lastId}`, {
            headers: { ...buildHeaders({}, false), Accept: 'text/event-stream' },
            signal: controller.signal,
          });
          if (resp.status === 401 && (await tryRefreshSession())) continue;
          if (!resp.ok || !resp.body) throw new Error(`stream ${resp.status}`);
          backoff = 1000;
          const reader = resp.body.getReader();
          const decoder = new TextDecoder();
          let buf = '';
          while (!stopped) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            let idx;
            while ((idx = buf.indexOf('\n\n')) >= 0) {
              const chunk = buf.slice(0, idx);
              buf = buf.slice(idx + 2);
              let event = 'message';
              let data = '';
              for (const line of chunk.split(/\r?\n/)) {
                if (line.startsWith('event:')) event = line.slice(6).trim();
                else if (line.startsWith('data:')) data += line.slice(5).trim();
              }
              if (event === 'run_event' && data) {
                try {
                  const ev = JSON.parse(data) as RunStreamEvent;
                  lastId = Math.max(lastId, ev.id);
                  handler.current(ev);
                } catch {
                  /* ignore malformed */
                }
              }
            }
          }
        } catch {
          if (stopped) return;
        }
        await new Promise(r => setTimeout(r, backoff));
        backoff = Math.min(backoff * 2, 15000);
      }
    };
    connect();
    return () => {
      stopped = true;
      controller?.abort();
    };
  }, [enabled]);
}
