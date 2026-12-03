import { useCallback, useEffect, useState } from 'react';
import { Pause, Play, Server } from 'lucide-react';
import { PageHeader, Badge, Button, Card, TableContainer } from '../../../components/ui';
import { automationService, type PortalLimitOut, type WorkerOut } from '../../../services/api/ops.service';
import { Can } from '../../../components/auth/Can';
import { PERMS } from '../../../services/api/permissions';

export function WorkerStatus() {
  const [workers, setWorkers] = useState<WorkerOut[]>([]);
  const [portals, setPortals] = useState<PortalLimitOut[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [w, p] = await Promise.all([automationService.workers().catch(() => []), automationService.portals()]);
      setWorkers(w);
      setPortals(p);
    } catch (e: any) {
      setError(e?.message || 'Could not load automation status');
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  const togglePause = async (p: PortalLimitOut) => {
    const reason = p.paused ? undefined : window.prompt('Reason for pausing live filings?', 'Maintenance') || 'Paused by admin';
    await automationService.updatePortal(p.portal_code, { paused: !p.paused, paused_reason: reason });
    load();
  };

  const setConcurrency = async (p: PortalLimitOut, value: number) => {
    await automationService.updatePortal(p.portal_code, { max_concurrent: value });
    load();
  };

  return (
    <div>
      <PageHeader title="Automation Workers" subtitle="Worker health, portal capacity and the live-filing kill switch."
        breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Workers' }]} />
      {error && <div style={{ color: 'var(--error)', marginBottom: 12 }}>{error}</div>}

      <h3 style={{ fontSize: 15, margin: '8px 0' }}>Statutory portals</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12, marginBottom: 24 }}>
        {portals.map(p => (
          <Card key={p.portal_code}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ textTransform: 'uppercase' }}>{p.portal_code}</strong>
              <Badge variant={p.paused ? 'error' : 'success'}>{p.paused ? 'Paused' : 'Accepting live filings'}</Badge>
            </div>
            {p.paused && <div style={{ fontSize: 13, color: 'var(--error)', marginBottom: 8 }}>{p.paused_reason}</div>}
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Concurrent sessions: {p.slots_in_use ?? '—'} / {p.max_concurrent} · min {p.min_start_interval_seconds}s between starts
            </div>
            <Can permission={PERMS.AUTOMATION_ADMIN}>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
                <Button variant={p.paused ? 'primary' : 'danger'} size="sm" icon={p.paused ? <Play size={14} /> : <Pause size={14} />} onClick={() => togglePause(p)}>
                  {p.paused ? 'Resume live filings' : 'Pause live filings'}
                </Button>
                <select className="select" value={p.max_concurrent} onChange={e => setConcurrency(p, Number(e.target.value))}>
                  {[1, 2, 3, 4, 5, 6, 8, 10].map(n => <option key={n} value={n}>Max {n} concurrent</option>)}
                </select>
              </div>
            </Can>
          </Card>
        ))}
      </div>

      <h3 style={{ fontSize: 15, margin: '8px 0' }}>Workers</h3>
      <TableContainer>
        <table className="table">
          <thead><tr><th>Worker</th><th>Status</th><th>Active / capacity</th><th>Browser</th><th>Adapter</th><th>Last seen</th><th></th></tr></thead>
          <tbody>
            {workers.map(w => (
              <tr key={w.id}>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}><Server size={14} style={{ display: 'inline', marginRight: 6 }} />{w.id}</td>
                <td><Badge size="sm" variant={w.status === 'online' ? 'success' : w.status === 'draining' ? 'warning' : 'error'}>{w.status}</Badge></td>
                <td>{w.active_runs} / {w.capacity}</td>
                <td>{w.browser_mode}</td>
                <td style={{ fontSize: 12 }}>{w.adapter_version}</td>
                <td style={{ fontSize: 12 }}>{new Date(w.last_seen_at).toLocaleString()}</td>
                <td>
                  {w.live_view_url && <a href={w.live_view_url} target="_blank" rel="noreferrer" style={{ marginRight: 8, fontSize: 12 }}>Live view</a>}
                  <Can permission={PERMS.AUTOMATION_ADMIN}>
                    {w.status === 'online' && <Button size="sm" variant="secondary" onClick={() => automationService.drain(w.id).then(load)}>Mark draining</Button>}
                  </Can>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!workers.length && (
          <div style={{ padding: 24, fontSize: 13, color: 'var(--text-muted)' }}>
            No queue workers registered. In inline mode, filings run inside the API process.
          </div>
        )}
      </TableContainer>
    </div>
  );
}
