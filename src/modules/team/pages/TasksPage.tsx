import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { tasks, getEmployee } from '../../../data/mockData';

const statusMap: Record<string, 'neutral' | 'info' | 'success' | 'error'> = { open: 'neutral', in_progress: 'info', completed: 'success', overdue: 'error' };

export function TasksPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const filtered = tasks.filter(t => q === '' || t.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader title="Tasks" subtitle="Operational task board for the team." breadcrumbs={[{ label: 'Team' }, { label: 'Tasks' }]} actions={<Button variant="primary" icon={<Plus size={16} />}>Create Task</Button>} />

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
        <input className="input" style={{ paddingLeft: 34, width: 300 }} placeholder="Search tasks…" value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Title</th><th>Assignee</th><th>Priority</th><th>Due</th><th>Status</th><th>Updated</th></tr></thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    No tasks found
                  </div>
                  <div style={{ fontSize: 13 }}>
                    {q ? 'No tasks match your search.' : 'All clear! No pending operational tasks in the queue.'}
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map(t => {
                const emp = getEmployee(t.assignee);
                return (
                  <tr key={t.id} className="clickable" onClick={() => navigate(`/tasks/${t.id}`)}>
                    <td style={{ fontWeight: 500 }}>{t.title}</td>
                    <td>{emp.name.split(' ')[0]}</td>
                    <td><Badge variant={t.priority === 'high' ? 'error' : t.priority === 'medium' ? 'warning' : 'neutral'} size="sm">{t.priority}</Badge></td>
                    <td style={{ fontSize: 12 }}>{t.due.slice(0, 10)}</td>
                    <td><Badge variant={statusMap[t.status]} size="sm">{t.status.replace(/_/g, ' ')}</Badge></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t.updated.slice(0, 10)}</td>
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
