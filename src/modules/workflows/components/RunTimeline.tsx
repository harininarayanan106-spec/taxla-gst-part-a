import { useCallback, useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { Card } from '@/components';
import { workflowService, type WorkflowRunEventOut } from '@/services/api/workflow.service';
import { useRunStream } from '@/hooks/useRunStream';

const LABELS: Record<string, string> = {
  RUN_STARTED: 'Run started',
  RUN_QUEUED: 'Queued for an automation worker',
  RUN_RUNNING: 'Running',
  RUN_WAITING_HUMAN: 'Waiting for operator',
  RUN_COMPLETED: 'Completed',
  RUN_FAILED: 'Failed',
  RUN_CANCELLED: 'Cancelled',
  RUN_OUTCOME_UNKNOWN: 'Outcome unknown — reconciliation required',
  RUN_RETRY_OF: 'Retry of an earlier run',
  CHECKPOINT_OPENED: 'Checkpoint opened',
  CHECKPOINT_RESOLVED: 'Checkpoint resolved',
  FINAL_SUBMIT_CLICKED: 'Final Submit clicked on the portal',
  URN_CAPTURED: 'Udyam Registration Number captured',
  STEP_RUNNING: 'Step started',
  STEP_COMPLETED: 'Step completed',
  STEP_FAILED: 'Step failed',
  STEP_WAITING_HUMAN: 'Step paused for operator',
};

const COLOR: Record<string, string> = {
  RUN_FAILED: 'var(--error)', STEP_FAILED: 'var(--error)', RUN_OUTCOME_UNKNOWN: 'var(--warning)',
  RUN_COMPLETED: 'var(--success)', URN_CAPTURED: 'var(--success)', FINAL_SUBMIT_CLICKED: 'var(--warning)',
};

/** Append-only run timeline (workflow_run_events), live via SSE with a 10 s polling fallback. */
export function RunTimeline({ runId }: { runId: number }) {
  const [events, setEvents] = useState<WorkflowRunEventOut[]>([]);

  const load = useCallback(async () => {
    try {
      setEvents(await workflowService.getRunEvents(runId));
    } catch {
      /* keep previous */
    }
  }, [runId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [load]);

  useRunStream(ev => {
    if (ev.run_id === runId) load();
  });

  return (
    <Card>
      <h3 style={{ fontSize: 15, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Activity size={16} /> Run timeline
      </h3>
      {events.length === 0 && <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No events recorded yet.</div>}
      <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {events.map(ev => (
          <li key={ev.id} style={{ display: 'flex', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ width: 8, height: 8, borderRadius: 4, marginTop: 6, background: COLOR[ev.event_type] || 'var(--text-muted)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>
                {LABELS[ev.event_type] || ev.event_type}
                {ev.step_order ? <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> · step {ev.step_order}</span> : null}
              </div>
              {ev.payload && (ev.payload.error || ev.payload.type || ev.payload.event) && (
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {[ev.payload.type, ev.payload.event, ev.payload.error].filter(Boolean).join(' · ')}
                </div>
              )}
            </div>
            <time style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              {new Date(ev.created_at).toLocaleTimeString()}
            </time>
          </li>
        ))}
      </ol>
    </Card>
  );
}
