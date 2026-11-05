import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search } from 'lucide-react';
import { PageHeader, Badge, Avatar, TableContainer, Button } from '../../../components/ui';
import { employees, applications, tasks } from '../../../data/mockData';

export function EmployeesPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const filtered = employees.filter(e => q === '' || e.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Employees" subtitle="Team members and workload management." breadcrumbs={[{ label: 'Team' }, { label: 'Employees' }]} actions={<Button variant="primary" icon={<UserPlus size={16} />}>Invite Employee</Button>} />

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
        <input className="input" style={{ paddingLeft: 34, width: 300 }} placeholder="Search employees…" value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Name</th><th>Role</th><th>Assigned Apps</th><th>Open Tasks</th><th>Overdue</th><th>Status</th></tr></thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
                  No team members found.
                </td>
              </tr>
            ) : (
              filtered.map(e => {
                const assignedCount = applications.filter(a => a.assignedTo === e.id).length;
                const openCount = tasks.filter(t => t.assignee === e.id && t.status !== 'completed').length;
                const overdueCount = tasks.filter(t => t.assignee === e.id && t.status === 'overdue').length;
                return (
                  <tr key={e.id} className="clickable" onClick={() => navigate(`/team/${e.id}`)}>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Avatar initials={e.initials} size={32} /><div><div style={{ fontWeight: 500 }}>{e.name}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.email}</div></div></div></td>
                    <td>{e.role}</td>
                    <td>{assignedCount}</td>
                    <td>{openCount}</td>
                    <td>{overdueCount > 0 ? <Badge variant="error" size="sm">{overdueCount}</Badge> : <span style={{ color: 'var(--text-muted)' }}>0</span>}</td>
                    <td><Badge variant={e.status === 'active' ? 'success' : e.status === 'invited' ? 'warning' : 'neutral'} size="sm">{e.status}</Badge></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
