import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Card, PageHeader, Badge, Avatar, TableContainer } from '../../../components/ui';
import { getEmployee, applications, getCustomer, tasks } from '../../../data/mockData';

export function EmployeeProfile() {
  const { employeeId } = useParams();
  const [tab, setTab] = useState('overview');
  const numericEmployeeId = employeeId ? Number(employeeId) : NaN;
  const emp = getEmployee(
    Number.isInteger(numericEmployeeId) ? numericEmployeeId : undefined
  );
  const empApps = applications.filter(a => a.assignedTo === emp.id);
  const empTasks = tasks.filter(t => t.assignee === emp.id);
  const assignedAppsCount = empApps.length;
  const openTasksCount = empTasks.filter(t => t.status !== 'completed').length;
  const overdueTasksCount = empTasks.filter(t => t.status === 'overdue').length;

  return (
    <div>
      <PageHeader breadcrumbs={[{ label: 'Team', to: '/team' }, { label: emp.name }]} title={emp.name} subtitle={emp.role} />

      <div className="tabs" style={{ marginBottom: 20 }}>
        {['Overview', 'Assigned Applications', 'Tasks', 'Activity'].map(t => <button key={t.toLowerCase()} className={`tab ${tab === t.toLowerCase() ? 'active' : ''}`} onClick={() => setTab(t.toLowerCase())}>{t}</button>)}
      </div>

      {tab === 'overview' && (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <Avatar initials={emp.initials} size={64} />
            <div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>{emp.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}><Mail size={14} style={{ display: 'inline', marginRight: 4 }} />{emp.email}</div>
              <Badge variant={emp.status === 'active' ? 'success' : 'warning'} size="sm">{emp.status}</Badge>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <Card><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Assigned Applications</div><div style={{ fontSize: 24, fontWeight: 600 }}>{assignedAppsCount}</div></Card>
            <Card><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Open Tasks</div><div style={{ fontSize: 24, fontWeight: 600 }}>{openTasksCount}</div></Card>
            <Card><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Overdue</div><div style={{ fontSize: 24, fontWeight: 600, color: overdueTasksCount > 0 ? 'var(--error)' : 'inherit' }}>{overdueTasksCount}</div></Card>
          </div>
        </Card>
      )}

      {tab === 'assigned applications' && (
        <TableContainer>
          <table className="table">
            <thead><tr><th>Reference</th><th>Customer</th><th>Stage</th></tr></thead>
            <tbody>
              {empApps.length === 0 ? (
                <tr><td colSpan={3} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>No applications assigned to this member.</td></tr>
              ) : (
                empApps.map(a => { const c = getCustomer(a.customerId); return (
                  <tr key={a.id}><td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{a.ref}</td><td>{c.name}</td><td><Badge variant="neutral" size="sm">{a.stage.replace(/_/g, ' ')}</Badge></td></tr>
                ); })
              )}
            </tbody>
          </table>
        </TableContainer>
      )}

      {tab === 'tasks' && (
        <TableContainer>
          <table className="table">
            <thead><tr><th>Title</th><th>Due</th><th>Priority</th><th>Status</th></tr></thead>
            <tbody>
              {empTasks.map(t => <tr key={t.id}><td>{t.title}</td><td style={{ fontSize: 12 }}>{t.due.slice(0, 10)}</td><td><Badge variant={t.priority === 'high' ? 'error' : 'neutral'} size="sm">{t.priority}</Badge></td><td><Badge variant="neutral" size="sm">{t.status}</Badge></td></tr>)}
            </tbody>
          </table>
        </TableContainer>
      )}

      {tab === 'activity' && <Card pad><div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No activity records available.</div></Card>}
    </div>
  );
}
