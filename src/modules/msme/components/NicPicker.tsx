import { useCallback, useEffect, useState } from 'react';
import { Sparkles, Plus, Check, X } from 'lucide-react';
import { Card, Badge, Button } from '@/components';
import { udyamService, type NicActivityOut, type NicCodeOut } from '@/services/api/ops.service';
import { Can } from '@/components/auth/Can';
import { PERMS } from '@/services/api/permissions';

/** NIC-2008 activity selection: search the local master, AI suggestions (reviewer approves), primary flag. */
export function NicPicker({ applicationId }: { applicationId: number }) {
  const [activities, setActivities] = useState<NicActivityOut[]>([]);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<NicCodeOut[]>([]);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => udyamService.nicList(applicationId).then(setActivities).catch(() => undefined), [applicationId]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (q.trim().length < 2) return setResults([]);
    const t = setTimeout(() => udyamService.nicSearch(q.trim()).then(setResults).catch(() => setResults([])), 250);
    return () => clearTimeout(t);
  }, [q]);

  const wrap = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await load();
    } catch (e: any) {
      setError(e?.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <h3 style={{ fontSize: 15, marginBottom: 8 }}>NIC activity codes</h3>
      {activities.length === 0 && <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>No activities selected yet.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
        {activities.map(a => (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <span style={{ fontFamily: 'var(--mono)' }}>{a.nic_code}</span>
            {a.is_primary && <Badge size="sm" variant="info">Primary</Badge>}
            <Badge size="sm" variant={a.status === 'approved' ? 'success' : a.status === 'rejected' ? 'error' : 'warning'}>{a.status}</Badge>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', flex: 1 }}>{a.source === 'ai_suggested' ? `AI · ${a.reason ?? ''}` : a.source}</span>
            {a.status === 'proposed' && (
              <Can permission={PERMS.INTELLIGENCE_REVIEW}>
                <Button size="sm" variant="secondary" icon={<Check size={12} />} disabled={busy} onClick={() => wrap(() => udyamService.nicDecide(applicationId, a.id, 'approved'))}>Approve</Button>
                <Button size="sm" variant="ghost" icon={<X size={12} />} disabled={busy} onClick={() => wrap(() => udyamService.nicDecide(applicationId, a.id, 'rejected'))}>Reject</Button>
              </Can>
            )}
            {a.status === 'approved' && !a.is_primary && (
              <Can permission={PERMS.INTELLIGENCE_REVIEW}>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => wrap(() => udyamService.nicDecide(applicationId, a.id, 'approved', true))}>Make primary</Button>
              </Can>
            )}
          </div>
        ))}
      </div>

      <Can permission={PERMS.REQUIREMENTS_EDIT}>
        <input className="input" placeholder="Search NIC code or description (e.g. 62011, software)" value={q} onChange={e => setQ(e.target.value)} />
        {results.length > 0 && (
          <div style={{ maxHeight: 220, overflow: 'auto', border: '1px solid var(--border)', borderRadius: 6, marginTop: 4 }}>
            {results.map(r => (
              <div key={r.code} style={{ display: 'flex', gap: 8, padding: '6px 10px', borderBottom: '1px solid var(--border)', fontSize: 13, alignItems: 'center' }}>
                <span style={{ fontFamily: 'var(--mono)' }}>{r.code}</span>
                <span style={{ flex: 1 }}>{r.description}</span>
                <Badge size="sm" variant="neutral">{r.activity_type}</Badge>
                <Button size="sm" variant="secondary" icon={<Plus size={12} />} disabled={busy}
                  onClick={() => wrap(() => udyamService.nicAdd(applicationId, r.code, activities.length === 0))}>Add</Button>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input className="input" style={{ flex: 1 }} placeholder="Describe the business activity for AI suggestions" value={description} onChange={e => setDescription(e.target.value)} />
          <Button variant="secondary" size="sm" icon={<Sparkles size={14} />} disabled={busy || description.trim().length < 3}
            onClick={() => wrap(() => udyamService.nicSuggest(applicationId, description.trim()))}>Suggest</Button>
        </div>
      </Can>
      {error && <div style={{ color: 'var(--error)', fontSize: 12, marginTop: 6 }}>{error}</div>}
    </Card>
  );
}
