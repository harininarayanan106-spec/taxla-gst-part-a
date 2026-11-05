import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, LayoutGrid, List } from 'lucide-react';
import { LinkButton, Card, PageHeader, Badge, Avatar, TableContainer, Button } from '../../../components/ui';
import { leads, getEmployee, type LeadStatus } from '../../../data/mockData';

const statusMap: Record<LeadStatus, 'neutral' | 'info' | 'success' | 'warning' | 'error'> = {
  new: 'info', contacted: 'warning', qualified: 'success', unqualified: 'neutral', converted: 'success',
};

export function LeadsPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const filtered = leads.filter(l => q === '' || l.name.toLowerCase().includes(q.toLowerCase()) || l.business.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Leads" subtitle="Manage enquiry pipeline and lead qualification." breadcrumbs={[{ label: 'Leads' }]} actions={<LinkButton to="/leads/new" variant="primary" icon={<Plus size={16} />}>New Lead</LinkButton>} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Open Leads</div><div style={{ fontSize: 20, fontWeight: 600 }}>{leads.filter(l => l.status !== 'converted').length}</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Unassigned</div><div style={{ fontSize: 20, fontWeight: 600, color: 'var(--warning)' }}>1</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Follow-ups Due</div><div style={{ fontSize: 20, fontWeight: 600 }}>{leads.filter(l => l.nextFollowUp).length}</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Qualified</div><div style={{ fontSize: 20, fontWeight: 600, color: 'var(--success)' }}>{leads.filter(l => l.status === 'qualified').length}</div></Card>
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
              {filtered.map(l => {
                const emp = getEmployee(l.assignedTo);
                return (
                  <tr key={l.id} className="clickable" onClick={() => navigate(`/leads/${l.id}`)}>
                    <td style={{ fontWeight: 500 }}>{l.name}</td>
                    <td>{l.business}</td>
                    <td>{l.service}</td>
                    <td>{l.source}</td>
                    <td><Badge variant={statusMap[l.status]} size="sm">{l.status}</Badge></td>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{emp && <><Avatar initials={emp.initials} size={24} /><span style={{ fontSize: 12 }}>{emp.name.split(' ')[0]}</span></>}</div></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{l.nextFollowUp ? l.nextFollowUp.slice(0, 10) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableContainer>
      ) : (
        <div style={{ display: 'flex', gap: 16, overflowX: 'auto' }}>
          {(['new', 'contacted', 'qualified', 'converted'] as LeadStatus[]).map(stage => (
            <div key={stage} style={{ minWidth: 240 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, textTransform: 'capitalize' }}>{stage} ({leads.filter(l => l.status === stage).length})</div>
              {leads.filter(l => l.status === stage).map(l => (
                <Card key={l.id} pad style={{ marginBottom: 8, cursor: 'pointer' }} >
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{l.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{l.business}</div>
                  <div style={{ marginTop: 8 }}><Badge variant={statusMap[l.status]} size="sm">{l.service}</Badge></div>
                </Card>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
