import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { PageHeader, Badge, Button, Card, TableContainer } from '../../../components/ui';
import { automationService, type AutomationConfig } from '../../../services/api/ops.service';
import type { WorkflowRunOut } from '../../../services/api/workflow.service';
import { useRunStream } from '../../../hooks/useRunStream';
import { Can, useCan } from '../../../components/auth/Can';
import { PERMS } from '../../../services/api/permissions';
import { RUN_STATUS_BADGE, RUN_STATUS_LABEL } from '../constants/errorCodes';

const COLUMNS: { key: string; label: string }[] = [
  { key: 'queued', label: 'Queued' },
  { key: 'running', label: 'Running' },
  { key: 'waiting_human', label: 'Waiting for operator' },
  { key: 'outcome_unknown', label: 'Needs reconciliation' },
];

export function AutomationQueue() {
  const [runs, setRuns] = useState<WorkflowRunOut[]>([]);
  const [config, setConfig] = useState<AutomationConfig | null>(null);
  const [bulkIds, setBulkIds] = useState('');
  const [bulkMode, setBulkMode] = useState('mock');
  const [bulkResult, setBulkResult] = useState<string | null>(null);
  const canPrioritise = useCan(PERMS.WORKFLOWS_PAUSE);
  const canLive = useCan([PERMS.WORKFLOWS_EXECUTE, PERMS.WORKFLOWS_EXECUTE_LIVE]);

  const load = useCallback(async () => {
    try {
      setRuns(await automationService.queue());
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    load();
    automationService.config().then(setConfig).catch(() => undefined);
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);
  useRunStream(ev => { if (ev.type.startsWith('RUN_') || ev.type.startsWith('CHECKPOINT_')) load(); });

  const bulkStart = async () => {
    const ids = Array.from(new Set(bulkIds.split(/[\s,]+/).map(Number).filter(n => Number.isInteger(n) && n > 0)));
    if (!ids.length) return setBulkResult('Enter one or more application ids.');
    if (bulkMode === 'live' && !window.confirm(`Start LIVE government filings for ${ids.length} application(s)?`)) return;
    try {
      const res = await automationService.bulkStart(ids, bulkMode);
      const failed = res.results.filter(r => !r.ok);
      setBulkResult(`Started ${res.started}/${ids.length}.` + (failed.length ? ` Skipped: ${failed.map(f => `#${f.application_id} (${typeof f.error === 'string' ? f.error : f.error?.message ?? 'error'})`).join('; ')}` : ''));
      load();
    } catch (e: any) {
      setBulkResult(e?.message || 'Bulk start failed');
    }
  };

  return (
    <div>
      <PageHeader title="Automation Queue" subtitle={config ? `Execution: ${config.execution} · Browser: ${config.browser_mode} · Checkpoint SLA ${Math.round(config.checkpoint_sla_seconds / 60)} min` : 'Active filings across all applications'}
        breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Queue' }]} />

      <Can permission={PERMS.WORKFLOWS_EXECUTE}>
        <Card style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>Bulk start</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <input className="input" style={{ minWidth: 280, flex: 1 }} placeholder="Application ids, e.g. 12, 15, 18" value={bulkIds} onChange={e => setBulkIds(e.target.value)} />
            <select className="select" value={bulkMode} onChange={e => setBulkMode(e.target.value)}>
              <option value="mock">Mock portal</option>
              <option value="vercel_demo">Demo portal</option>
              <option value="live" disabled={!canLive}>Live portal</option>
            </select>
            <Button variant="primary" icon={<Play size={14} />} onClick={bulkStart}>Start</Button>
          </div>
          {bulkResult && <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-secondary)' }}>{bulkResult}</div>}
        </Card>
      </Can>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        {COLUMNS.map(col => {
          const items = runs.filter(r => r.status === col.key);
          return (
            <Card key={col.key}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>{col.label}</strong>
                <Badge variant={RUN_STATUS_BADGE[col.key]} size="sm">{items.length}</Badge>
              </div>
              {items.map(r => (
                <div key={r.id} style={{ padding: '8px 0', borderTop: '1px solid var(--border)', fontSize: 13 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Link to={`/workflows/runs/${r.id}`} style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{r.run_reference}</Link>
                    <Badge variant={r.mode === 'live' ? 'orange' : 'neutral'} size="sm">{r.mode}</Badge>
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>App #{r.application_id} · {r.current_step.replace(/_/g, ' ')}</div>
                  {canPrioritise && col.key === 'queued' && (
                    <select className="select" style={{ marginTop: 4, fontSize: 12 }} value={r.priority ?? 5}
                      onChange={e => automationService.setPriority(r.id, Number(e.target.value)).then(load)}>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(p => <option key={p} value={p}>Priority {p}{p === 1 ? ' (highest)' : ''}</option>)}
                    </select>
                  )}
                </div>
              ))}
              {!items.length && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>None</div>}
            </Card>
          );
        })}
      </div>
      <TableContainer>
        <div style={{ padding: 12, fontSize: 12, color: 'var(--text-muted)' }}>
          Statuses: {Object.entries(RUN_STATUS_LABEL).map(([k, v]) => `${k} = ${v}`).join(' · ')}
        </div>
      </TableContainer>
    </div>
  );
}

