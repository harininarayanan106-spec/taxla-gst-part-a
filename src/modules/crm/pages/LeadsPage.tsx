import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, LayoutGrid, List, Users } from 'lucide-react';
import { LinkButton, Card, PageHeader, Badge, Avatar, TableContainer, Button } from '../../../components/ui';
import { leads, getEmployee, syncDatabaseState, type LeadStatus } from '../../../data/mockData';

const statusMap: Record<LeadStatus, 'neutral' | 'info' | 'success' | 'warning' | 'error'> = {
  new: 'info', contacted: 'warning', qualified: 'success', unqualified: 'neutral', converted: 'success',
};

export function LeadsPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [, setRefreshKey] = useState(0);

  useEffect(() => {
    syncDatabaseState();
    const handleUpdate = () => setRefreshKey(k => k + 1);
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, []);

  const filtered = leads.filter(l =>
    q === '' ||
    l.name.toLowerCase().includes(q.toLowerCase()) ||
    l.business.toLowerCase().includes(q.toLowerCase()) ||
    l.phone.toLowerCase().includes(q.toLowerCase())
  );

  const openLeadsCount = leads.filter(l => l.status !== 'converted').length;
  const unassignedCount = leads.filter(l => !l.assignedTo).length;
  const followUpsCount = leads.filter(l => l.nextFollowUp).length;
  const qualifiedCount = leads.filter(l => l.status === 'qualified').length;

  return (
    <div>
      <PageHeader
        title="Leads"
        subtitle="Manage enquiry pipeline and lead qualification."
        breadcrumbs={[{ label: 'Leads' }]}
        actions={<LinkButton to="/leads/new" variant="primary" icon={<Plus size={16} />}>New Lead</LinkButton>}
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Open Leads</div><div style={{ fontSize: 20, fontWeight: 600 }}>{openLeadsCount}</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Unassigned</div><div style={{ fontSize: 20, fontWeight: 600, color: unassignedCount > 0 ? 'var(--warning)' : 'inherit' }}>{unassignedCount}</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Follow-ups Due</div><div style={{ fontSize: 20, fontWeight: 600 }}>{followUpsCount}</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Qualified</div><div style={{ fontSize: 20, fontWeight: 600, color: 'var(--success)' }}>{qualifiedCount}</div></Card>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
          <input className="input" style={{ paddingLeft: 34, width: 280 }} placeholder="Search leads…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <Button variant={view === 'table' ? 'secondary' : 'ghost'} size="sm" icon={<List size={16} />} onClick={() => setView('table')}>Table</Button>
          <Button variant={view === 'kanban' ? 'secondary' : 'ghost'} size="sm" icon={<LayoutGrid size={16} />} onClick={() => setView('kanban')}>Pipeline</Button>
        </div>
      </div>

      {view === 'table' ? (
        <TableContainer>
          <table className="table">
            <thead><tr><th>Name</th><th>Business</th><th>Service</th><th>Source</th><th>Status</th><th>Assigned</th><th>Next Follow-up</th></tr></thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                    <Users size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 8px' }} />
                    <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                      No leads found
                    </div>
                    <div style={{ fontSize: 13, marginBottom: 16 }}>
                      {q ? 'No leads match your search criteria.' : 'No enquiries or leads recorded yet.'}
                    </div>
                    <LinkButton to="/leads/new" variant="primary" size="sm" icon={<Plus size={14} />}>
                      Create First Lead
                    </LinkButton>
                  </td>
                </tr>
              ) : (
                filtered.map(l => {
                  const emp = getEmployee(l.assignedTo);
                  return (
                    <tr key={l.id} className="clickable" onClick={() => navigate(`/leads/${l.id}`)}>
                      <td style={{ fontWeight: 500 }}>{l.name}</td>
                      <td>{l.business}</td>
                      <td>{l.service}</td>
                      <td>{l.source}</td>
                      <td><Badge variant={statusMap[l.status]} size="sm">{l.status}</Badge></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {emp && (
                            <>
                              <Avatar initials={emp.initials} size={24} />
                              <span style={{ fontSize: 12 }}>{emp.name.split(' ')[0]}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{l.nextFollowUp ? l.nextFollowUp.slice(0, 10) : '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto' }}>
          {(['new', 'contacted', 'qualified', 'converted'] as LeadStatus[]).map(stage => {
            const stageLeads = leads.filter(l => l.status === stage);
            return (
              <div key={stage} style={{ minWidth: 240, flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, textTransform: 'capitalize' }}>
                  {stage} ({stageLeads.length})
                </div>
                {stageLeads.length === 0 ? (
                  <div style={{ padding: 16, border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
                    No leads in {stage}
                  </div>
                ) : (
                  stageLeads.map(l => (
                    <div key={l.id} style={{ marginBottom: 8, cursor: 'pointer' }} onClick={() => navigate(`/leads/${l.id}`)}>
                      <Card pad>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.business}</div>
                        <div style={{ marginTop: 8 }}><Badge variant={statusMap[l.status]} size="sm">{l.service}</Badge></div>
                      </Card>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
