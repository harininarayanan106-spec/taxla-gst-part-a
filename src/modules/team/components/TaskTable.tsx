import { Link } from 'react-router-dom';
import { Badge, Button, TableContainer } from '../../../components/ui';
import { TaskPriorityBadge, TaskStatusBadge } from './TaskBadges';
import type { TaskRecord } from '../types/tasks';
import type { GroupRecord } from '../types/groups';

export function TaskTable({
  tasks,
  groups,
  groupId,
  isAdmin,
  currentUserId,
  loading,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  tasks: TaskRecord[];
  groups: GroupRecord[];
  groupId?: number;
  isAdmin: boolean;
  // Auth user IDs are UUID strings; compared by string value since task IDs may be numeric.
  currentUserId?: string;
  loading?: boolean;
  onEdit?: (task: TaskRecord) => void;
  onDelete?: (task: TaskRecord) => void;
  onStatusChange?: (task: TaskRecord, status: TaskRecord['status']) => void;
}) {
  return (
    <TableContainer>
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <table className="table" style={{ minWidth: 850 }}>
          <thead><tr>{!groupId && <th>Group</th>}<th>Task Title</th><th>Assigned User</th><th>Status</th><th>Priority</th><th>Due Date</th><th>Created</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={groupId ? 7 : 8} style={cellCenter}>Loading tasks…</td></tr> : !tasks.length ? <tr><td colSpan={groupId ? 7 : 8} style={cellCenter}><strong>No tasks found</strong><div style={{ fontSize: 13, marginTop: 4 }}>Tasks visible to you will appear here.</div></td></tr> : tasks.map(task => {
              const group = groups.find(item => item.id === task.group_id);
              const canChangeStatus = !isAdmin && task.assigned_to != null && String(task.assigned_to) === currentUserId;
              return <tr key={`${task.group_id}-${task.id}`}>
                {!groupId && <td>{group ? <Link to={`/team/groups/${group.id}`} style={{ color: 'var(--text-primary)' }}>{group.name}</Link> : `Group ${task.group_id}`}</td>}
                <td style={{ fontWeight: 600 }}><Link to={`/team/groups/${task.group_id}/tasks/${task.id}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>{task.title}</Link>{task.description && <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 3 }}>{task.description}</div>}</td>
                <td>{task.assigned_name || 'Unassigned'}</td>
                <td>{isAdmin || canChangeStatus ? <select aria-label={`Status for ${task.title}`} value={task.status} onChange={event => onStatusChange?.(task, event.target.value as TaskRecord['status'])} style={compactSelect}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="done">Done</option><option value="cancelled">Cancelled</option></select> : <TaskStatusBadge status={task.status} />}</td>
                <td><TaskPriorityBadge priority={task.priority} /></td>
                <td>{formatDate(task.due_date)}</td>
                <td>{formatDate(task.created_at)}</td>
                <td><div style={{ display: 'flex', gap: 5 }}>{isAdmin && <><Button size="sm" variant="secondary" onClick={() => onEdit?.(task)}>Edit</Button><Button size="sm" variant="danger" onClick={() => onDelete?.(task)}>Delete</Button></>}</div></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
    </TableContainer>
  );
}

export function formatDate(value: string | null | undefined) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

const cellCenter = { textAlign: 'center' as const, padding: '40px 16px', color: 'var(--text-secondary)' };
const compactSelect = { maxWidth: 140, padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 12 };
