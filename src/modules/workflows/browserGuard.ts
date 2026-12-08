import { workflowService, BROWSER_SESSION_ACTIVE, type BrowserSessionOut } from '@/services/api/workflow.service';

function describe(s?: Partial<BrowserSessionOut> | null): string {
  if (!s) return 'A browser session';
  const who = s.mode === 'manual' ? 'in manual mode' : 'by automation';
  const app = s.application_id ? ` for application #${s.application_id}` : '';
  return `A portal browser is open ${who}${app}`;
}

/**
 * Pre-launch guard for automated runs. If a manual browser is open on the filing display, ask the
 * operator before closing it; the server's 409 BROWSER_SESSION_ACTIVE is handled the same way.
 * Returns null when the operator declines.
 */
export async function launchWithBrowserGuard<T>(launch: (forceReplace: boolean) => Promise<T>): Promise<T | null> {
  let forceReplace = false;
  try {
    const s = await workflowService.getActiveBrowserSession();
    if (s.active && s.mode === 'manual') {
      if (!window.confirm(`${describe(s)}. Close it and start a new automated run?`)) return null;
      forceReplace = true;
    }
  } catch {
    // Advisory only; the server still enforces the display lock.
  }
  try {
    return await launch(forceReplace);
  } catch (e: any) {
    if (!forceReplace && e?.code === BROWSER_SESSION_ACTIVE) {
      const s = (e?.details as any)?.session as BrowserSessionOut | undefined;
      if (!window.confirm(`${describe(s)}. Close it and start a new automated run?`)) return null;
      return launch(true);
    }
    throw e;
  }
}

/** Open the portal manually; asks before replacing another application's manual session. */
export async function openManualWithGuard(applicationId: number): Promise<BrowserSessionOut | null> {
  try {
    return await workflowService.startManualSession(applicationId);
  } catch (e: any) {
    if (e?.code === BROWSER_SESSION_ACTIVE) {
      const s = (e?.details as any)?.session as BrowserSessionOut | undefined;
      if (!window.confirm(`${describe(s)}. Close it and open the portal for this application?`)) return null;
      return workflowService.startManualSession(applicationId, { forceReplace: true });
    }
    throw e;
  }
}
