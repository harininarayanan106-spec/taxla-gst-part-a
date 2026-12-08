import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';

import { Badge, Button, Card, PageHeader } from '../../../components/ui';
import { useAuthContext } from '@/context/AuthContext';
import { tasksService } from '../services/tasks.service';
import { groupsService } from '../services/groups.service';
import { getTeamApiError } from '../services/errors';
import type { GroupRecord } from '../types/groups';
import type { TaskRecord, TaskStatus } from '../types/tasks';
import { TaskPriorityBadge, TaskStatusBadge } from '../components/TaskBadges';
import { ConfirmDialog } from '../components/GroupModals';
import { TaskFormModal } from '../components/TaskModals';

export function TaskDetails() {
  const { groupId: rawGroupId, taskId: rawTaskId } = useParams();
  const groupId = Number(rawGroupId);
  const taskId = Number(rawTaskId);
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'Admin';
  const [group, setGroup] = useState<GroupRecord | null>(null);
  const [task, setTask] = useState<TaskRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!Number.isInteger(groupId) || !Number.isInteger(taskId)) {
      setError('This task URL is incomplete. Open the task from a group or the task list.');
      setLoading(false);
      return;
    }
    setLoading(true); setError('');
    try {
      const [groupResult, taskResult] = await Promise.all([
        groupsService.get(groupId),
        tasksService.get(groupId, taskId),
      ]);
      setGroup(groupResult); setTask(taskResult);
    } catch (reason) { setError(getTeamApiError(reason, 'Unable to load this task.')); }
    finally { setLoading(false); }
  }, [groupId, taskId]);

  useEffect(() => { void load(); }, [load]);

  const setStatus = async (status: TaskStatus) => {
    if (!task) return;
    setBusy(true); setError('');
    try { await tasksService.updateStatus(groupId, task.id, status); await load(); }
    catch (reason) { setError(getTeamApiError(reason, 'Unable to update task status.')); }
    finally { setBusy(false); }
  };

  const deleteTask = async () => {
    if (!task) return;
    setBusy(true); setError('');
    try { await tasksService.remove(groupId, task.id); setDeleting(false); navigate(`/team/groups/${groupId}`, { replace: true }); }
    catch (reason) { setError(getTeamApiError(reason, 'Unable to delete task.')); setDeleting(false); }
    finally { setBusy(false); }
  };

  if (loading) return <div role="status" style={{ padding: 32 }}>Loading task…</div>;
  if (error && !task) return <div><div role="alert" style={errorStyle}>{error}</div><Button variant="secondary" onClick={() => void load()} icon={<RefreshCw size={14} />}>Retry</Button><Button variant="ghost" onClick={() => navigate('/team/tasks')}>Back to Tasks</Button></div>;
  if (!task || !group) return <div role="alert" style={errorStyle}>This task is not available.</div>;
  const canUpdateStatus = isAdmin || (task.assigned_to != null && String(task.assigned_to) === user?.id);

  return (
    <div>
      <PageHeader
        title={task.title}
        subtitle={`Task in ${group.name}`}
        breadcrumbs={[{ label: 'Team' }, { label: 'Groups', to: '/team/groups' }, { label: group.name, to: `/team/groups/${groupId}` }, { label: 'Task' }]}
        actions={<Button variant="secondary" icon={<ArrowLeft size={15} />} onClick={() => navigate(`/team/groups/${groupId}`)}>Back to Group</Button>}
      />
      {error && <div role="alert" style={errorStyle}>{error}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(250px, 320px)', gap: 18 }}>
        <Card>
          <h2 style={sectionHeading}>Task details</h2>
          <div style={detailLabel}>Description</div>
          <p style={{ margin: '5px 0 22px', fontSize: 14, lineHeight: 1.65 }}>{task.description || 'No description provided.'}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16 }}>
            <div><div style={detailLabel}>Assignee</div><div style={detailValue}>{task.assigned_name || 'Unassigned'}</div></div>
            {isAdmin && task.assigned_email && <div><div style={detailLabel}>Assignee email</div><div style={detailValue}>{task.assigned_email}</div></div>}
            <div><div style={detailLabel}>Created</div><div style={detailValue}>{formatDate(task.created_at)}</div></div>
            <div><div style={detailLabel}>Due date</div><div style={detailValue}>{formatDate(task.due_date)}</div></div>
          </div>
          {canUpdateStatus && <label style={{ display: 'grid', gap: 6, maxWidth: 250, marginTop: 22, fontSize: 13, fontWeight: 600 }}>Update status
            <select disabled={busy} value={task.status} onChange={event => void setStatus(event.target.value as TaskStatus)} style={selectStyle}>
              <option value="todo">To do</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="done">Done</option><option value="cancelled">Cancelled</option>
            </select>
          </label>}
        </Card>
        <div style={{ display: 'grid', alignContent: 'start', gap: 16 }}>
          <Card><h2 style={sectionHeading}>Task status</h2><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><TaskStatusBadge status={task.status} /><TaskPriorityBadge priority={task.priority} /></div></Card>
          <Card><h2 style={sectionHeading}>Group</h2><Link to={`/team/groups/${groupId}`} style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{group.name}</Link><div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 5 }}>{group.member_count} members</div></Card>
          {isAdmin && <Card><h2 style={sectionHeading}>Admin actions</h2><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}><Button variant="secondary" onClick={() => setEditing(true)}>Edit / Reassign</Button><Button variant="danger" onClick={() => setDeleting(true)}>Delete</Button></div></Card>}
        </div>
      </div>
      <TaskFormModal open={editing} groups={[group]} initialTask={task} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); void load(); }} />
      <ConfirmDialog open={deleting} title="Delete Task" message={`Delete “${task.title}”? This action cannot be undone.`} confirmLabel="Delete Task" busy={busy} onCancel={() => setDeleting(false)} onConfirm={() => void deleteTask()} />
    </div>
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}
const sectionHeading = { margin: '0 0 16px', fontSize: 15, fontWeight: 600 };
const detailLabel = { color: 'var(--text-secondary)', fontSize: 12 };
const detailValue = { marginTop: 5, fontSize: 13, fontWeight: 500, overflowWrap: 'anywhere' as const };
const errorStyle = { padding: 12, marginBottom: 14, borderRadius: 8, color: 'var(--error)', background: 'var(--error-bg)' };
const selectStyle = { padding: '9px 10px', border: '1px solid var(--border)', borderRadius: 7, background: 'var(--surface)', color: 'var(--text-primary)' };
