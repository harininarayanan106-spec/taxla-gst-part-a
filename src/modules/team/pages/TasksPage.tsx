import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw, Search } from 'lucide-react';

import { Button, Card, PageHeader } from '../../../components/ui';
import { useAuthContext } from '@/context/AuthContext';
import { groupsService } from '../services/groups.service';
import { tasksService } from '../services/tasks.service';
import { getTeamApiError } from '../services/errors';
import type { GroupRecord } from '../types/groups';
import type { TaskPriority, TaskRecord, TaskStatus } from '../types/tasks';
import { TaskTable } from '../components/TaskTable';
import { ConfirmDialog } from '../components/GroupModals';
import { TaskFormModal } from '../components/TaskModals';

export function TasksPage() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'Admin';
  const [groups, setGroups] = useState<GroupRecord[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<TaskRecord | null>(null);
  const [deleting, setDeleting] = useState<TaskRecord | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const groupResults = await groupsService.list();
      setGroups(groupResults);
      const taskResults = await Promise.all(groupResults.map(group => tasksService.list(group.id)));
      setTasks(taskResults.flat());
    } catch (reason) { setError(getTeamApiError(reason, 'Unable to load tasks.')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return tasks.filter(task => {
      const group = groups.find(item => item.id === task.group_id);
      return (!term || task.title.toLowerCase().includes(term) || (task.description ?? '').toLowerCase().includes(term))
        && (!groupFilter || String(task.group_id) === groupFilter)
        && (!statusFilter || task.status === statusFilter)
        && (!priorityFilter || task.priority === priorityFilter);
    });
  }, [tasks, groups, query, groupFilter, statusFilter, priorityFilter]);

  const changeStatus = async (task: TaskRecord, status: TaskStatus) => {
    try { await tasksService.updateStatus(task.group_id, task.id, status); await loadData(); }
    catch (reason) { setError(getTeamApiError(reason, 'Could not update task status.')); }
  };

  const deleteTask = async () => {
    if (!deleting) return;
    setDeletingBusy(true); setError('');
    try { await tasksService.remove(deleting.group_id, deleting.id); setDeleting(null); setNotice('Task deleted.'); await loadData(); }
    catch (reason) { setError(getTeamApiError(reason, 'Could not delete this task.')); setDeleting(null); }
    finally { setDeletingBusy(false); }
  };

  const clearFilters = () => { setQuery(''); setGroupFilter(''); setStatusFilter(''); setPriorityFilter(''); };

  return (
    <div>
      <PageHeader title="Tasks" subtitle={isAdmin ? 'Manage tasks across your groups.' : 'Tasks assigned to you in your groups.'} breadcrumbs={[{ label: 'Team' }, { label: 'Tasks' }]} actions={isAdmin ? <Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>Create Task</Button> : undefined} />
      {notice && <div role="status" style={noticeStyle}>{notice}</div>}
      {error && <div role="alert" style={errorStyle}><span>{error}</span><Button size="sm" variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void loadData()}>Retry</Button></div>}
      <Card style={{ marginBottom: 16 }}>
        <div style={filterRow}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}><Search size={15} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} /><input className="input" aria-label="Search tasks" placeholder="Search task title…" value={query} onChange={event => setQuery(event.target.value)} style={{ width: '100%', paddingLeft: 33 }} /></div>
          <select aria-label="Filter by group" value={groupFilter} onChange={event => setGroupFilter(event.target.value)} style={selectStyle}><option value="">All groups</option>{groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}</select>
          <select aria-label="Filter by status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)} style={selectStyle}><option value="">All statuses</option><option value="todo">To do</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="done">Done</option><option value="cancelled">Cancelled</option></select>
          <select aria-label="Filter by priority" value={priorityFilter} onChange={event => setPriorityFilter(event.target.value)} style={selectStyle}><option value="">All priorities</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select>
          <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>
        </div>
      </Card>
      {!loading && !error && !groups.length ? <Card><div style={emptyStyle}>You do not have any groups yet. Tasks are listed from your available groups.</div></Card> : <Card pad={false}><TaskTable tasks={filtered} groups={groups} isAdmin={isAdmin} currentUserId={user?.id} loading={loading} onEdit={setEditing} onDelete={setDeleting} onStatusChange={changeStatus} /></Card>}
      <TaskFormModal open={createOpen} groups={groups} onClose={() => setCreateOpen(false)} onSaved={groupId => { setNotice('Task created.'); void loadData(); navigate(`/team/groups/${groupId}`); }} />
      <TaskFormModal open={!!editing} groups={groups} initialTask={editing} onClose={() => setEditing(null)} onSaved={() => { setNotice('Task updated.'); void loadData(); }} />
      <ConfirmDialog open={!!deleting} title="Delete Task" message={`Delete “${deleting?.title ?? 'this task'}”? This cannot be undone.`} confirmLabel="Delete Task" busy={deletingBusy} onCancel={() => setDeleting(null)} onConfirm={() => void deleteTask()} />
    </div>
  );
}

const filterRow = { display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' as const };
const selectStyle = { minWidth: 145, padding: '9px 10px', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-primary)', background: 'var(--surface)', font: 'inherit', fontSize: 13 };
const errorStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 12, marginBottom: 14, borderRadius: 8, background: 'var(--error-bg)', color: 'var(--error)' };
const noticeStyle = { padding: 12, marginBottom: 14, borderRadius: 8, color: 'var(--success)', background: 'var(--success-bg)' };
const emptyStyle = { padding: 28, textAlign: 'center' as const, color: 'var(--text-secondary)', fontSize: 13 };
