import { PageHeader, Badge, TableContainer } from '../../../components/ui';
import { employees } from '../../../data/mockData';

export function UsersRolesPage() {
  return (
    <div>
      <PageHeader title="Users & Roles" subtitle="Manage user accounts and role-based permissions." breadcrumbs={[{ label: 'Administration' }, { label: 'Users & Roles' }]} />
      <TableContainer>
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last Active</th></tr></thead>
          <tbody>
            {employees.map(e => (
              <tr key={e.id}>
                <td style={{ fontWeight: 500 }}>{e.name}</td>
                <td style={{ fontSize: 12 }}>{e.email}</td>
                <td>{e.role}</td>
                <td><Badge variant={e.status === 'active' ? 'success' : 'warning'} size="sm">{e.status}</Badge></td>
                <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>2h ago</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
