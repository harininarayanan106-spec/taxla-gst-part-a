import { useCallback, useEffect, useState } from 'react';
import { workflowService, type BrowserSessionOut } from '@/services/api/workflow.service';

/**
 * Polls the persistent filing browser's state (GET /workflows/sessions/active) so the UI knows
 * whether Chromium is open and whether the operator or the automation is in control.
 */
export function useBrowserSession(
  filter: { applicationId?: number; runId?: number } = {},
  { enabled = true, intervalMs = 5000 }: { enabled?: boolean; intervalMs?: number } = {},
) {
  const { applicationId, runId } = filter;
  const [session, setSession] = useState<BrowserSessionOut | null>(null);

  const refresh = useCallback(async () => {
    try {
      const s = await workflowService.getActiveBrowserSession({ applicationId, runId });
      setSession(s);
      return s;
    } catch {
      return null; // keep the last known state on a transient error
    }
  }, [applicationId, runId]);

  useEffect(() => {
    if (!enabled) return;
    refresh();
    const t = setInterval(refresh, intervalMs);
    return () => clearInterval(t);
  }, [enabled, intervalMs, refresh]);

  return { session, refresh };
}
