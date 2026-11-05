import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { LinkButton, PageHeader, Badge, Avatar, TableContainer } from '../../../components/ui';
import { customers, getEmployee } from '../../../data/mockData';

export function CustomersPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const filtered = customers.filter(c => q === '' || c.name.toLowerCase().includes(q.toLowerCase()) || c.business.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Customers" subtitle="Central directory of all customer records." breadcrumbs={[{ label: 'Customers' }]} actions={<LinkButton to="/customers/new" variant="primary" icon={<Plus size={16} />}>New Customer</LinkButton>} />

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
        <input className="input" style={{ paddingLeft: 34, width: 300 }} placeholder="Search by name or business…" value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Name</th><th>Business</th><th>Phone</th><th>City</th><th>Applications</th><th>Assigned</th><th>Last Activity</th></tr></thead>
          <tbody>
            {filtered.map(c => {
              const emp = getEmployee(c.assignedTo);
              return (
                <tr key={c.id} className="clickable" onClick={() => navigate(`/customers/${c.id}`)}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Avatar initials={c.name.split(' ').map(n => n[0]).join('').slice(0, 2)} size={32} /><span style={{ fontWeight: 500 }}>{c.name}</span></div></td>
                  <td>{c.business}</td>
                  <td style={{ fontSize: 12 }}>{c.phone}</td>
                  <td>{c.city}</td>
                  <td>{c.appCount > 0 ? <Badge variant="info" size="sm">{c.appCount}</Badge> : <span style={{ color: 'var(--text-muted)' }}>0</span>}</td>
                  <td>{emp.name.split(' ')[0]}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.lastActivity.slice(0, 10)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
