import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { PageHeader, Badge, Button, TableContainer, Modal } from '../../../components/ui';
import { auditService, type AuditLogOut } from '../../../services/api/ops.service';

const PAGE = 50;

/** Append-only, hash-chained audit trail (backend: app/modules/audit). */
export function AuditLogs() {
  const [rows, setRows] = useState<AuditLogOut[]>([]);
  const [offset, setOffset] = useState(0);
  const [filters, setFilters] = useState({ entity: '', entity_id: '', action: '' });
  const [selected, setSelected] = useState<AuditLogOut | null>(null);
  const [chain, setChain] = useState<{ valid: boolean; checked: number; broken_at_seq: number | null } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setRows(await auditService.list({
        entity: filters.entity || undefined, entity_id: filters.entity_id || undefined,
        action: filters.action || undefined, limit: PAGE, offset,
      }));
    } catch (e: any) {
      setError(e?.message || 'Could not load audit logs');
    }
  }, [filters, offset]);

  useEffect(() => { load(); }, [load]);

  const verify = async () => {
    try {
      setChain(await auditService.verify());
    } catch (e: any) {
      setError(e?.message || 'Verification failed');
    }
  };

  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Tamper-evident record of every significant action (append-only, hash-chained)."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Audit Logs' }]}
        actions={<Button variant="secondary" icon={<ShieldCheck size={16} />} onClick={verify}>Verify chain</Button>} />

      {chain && (
        <div style={{ padding: 12, marginBottom: 12, borderRadius: 'var(--radius-lg)', display: 'flex', gap: 8, alignItems: 'center',
          background: chain.valid ? 'var(--success-bg, #ecfdf5)' : 'var(--error-bg)', border: `1px solid ${chain.valid ? 'var(--success)' : 'var(--error-border)'}` }}>
          {chain.valid ? <ShieldCheck size={18} style={{ color: 'var(--success)' }} /> : <ShieldAlert size={18} style={{ color: 'var(--error)' }} />}
          <span style={{ fontSize: 13 }}>
            {chain.valid ? `Chain intact — ${chain.checked} entries verified.` : `Chain BROKEN at sequence ${chain.broken_at_seq}. Escalate to security immediately.`}
          </span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <input className="input" placeholder="Entity (e.g. WorkflowRun)" value={filters.entity} onChange={e => { setOffset(0); setFilters(f => ({ ...f, entity: e.target.value })); }} />
        <input className="input" placeholder="Entity id" value={filters.entity_id} onChange={e => { setOffset(0); setFilters(f => ({ ...f, entity_id: e.target.value })); }} />
        <input className="input" placeholder="Action (e.g. CHECKPOINT_RESOLVED)" value={filters.action} onChange={e => { setOffset(0); setFilters(f => ({ ...f, action: e.target.value.toUpperCase() })); }} />
      </div>
      {error && <div style={{ color: 'var(--error)', marginBottom: 8 }}>{error}</div>}

      <TableContainer>
        <table className="table">
          <thead><tr><th>#</th><th>Time</th><th>Action</th><th>Entity</th><th>Actor</th><th>Request</th></tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} onClick={() => setSelected(r)} style={{ cursor: 'pointer' }}>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{r.seq ?? '—'}</td>
                <td style={{ fontSize: 12 }}>{new Date(r.timestamp).toLocaleString()}</td>
                <td><Badge size="sm" variant="neutral">{r.action}</Badge></td>
                <td style={{ fontSize: 13 }}>{r.entity_name} {r.entity_id ? `#${r.entity_id}` : ''}</td>
                <td style={{ fontSize: 12 }}>{r.actor_type}{r.user_id ? ` · user ${r.user_id}` : ''}</td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)' }}>{r.request_id?.slice(0, 8) ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && !error && <div style={{ padding: 32, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>No audit entries match.</div>}
      </TableContainer>
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <Button variant="secondary" size="sm" disabled={offset === 0} onClick={() => setOffset(o => Math.max(0, o - PAGE))}>Previous</Button>
        <Button variant="secondary" size="sm" disabled={rows.length < PAGE} onClick={() => setOffset(o => o + PAGE)}>Next</Button>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `${selected.action} · ${selected.entity_name}` : ''} width={720}>
        {selected && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12 }}>
            <div><strong>Before</strong><pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(selected.before_state ?? {}, null, 2)}</pre></div>
            <div><strong>After</strong><pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(selected.after_state ?? {}, null, 2)}</pre></div>
            <div style={{ gridColumn: '1 / -1', fontFamily: 'var(--mono)', color: 'var(--text-muted)' }}>row_hash {selected.row_hash}</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
