import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, RefreshCw, Trash2, Users } from 'lucide-react';

import { Badge, Button, Card, PageHeader } from '../../../components/ui';
import { useAuthContext } from '@/context/AuthContext';
import { groupsService } from '../services/groups.service';
import { tasksService } from '../services/tasks.service';
import { getTeamApiError } from '../services/errors';
import type { GroupRecord } from '../types/groups';
import type { TaskRecord, TaskStatus } from '../types/tasks';
import { AddMembersModal, ConfirmDialog } from '../components/GroupModals';
import { TaskFormModal } from '../components/TaskModals';
import { TaskTable, formatDate } from '../components/TaskTable';

export function GroupDetailsPage() {
  const { groupId: rawGroupId } = useParams();
  const groupId = Number(rawGroupId);
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'Admin';
  const [group, setGroup] = useState<GroupRecord | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [addMembersOpen, setAddMembersOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskRecord | null>(null);
  const [removingMember, setRemovingMember] = useState<{ id: number; name: string } | null>(null);
  const [deletingTask, setDeletingTask] = useState<TaskRecord | null>(null);
  const [busy, setBusy] = useState(false);

  const loadData = useCallback(async () => {
    if (!Number.isInteger(groupId) || groupId < 1) { setError('Invalid group ID.'); setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const [groupResult, taskResult] = await Promise.all([groupsService.get(groupId), tasksService.list(groupId)]);
      setGroup(groupResult); setTasks(taskResult);
    } catch (reason) { setError(getTeamApiError(reason, 'Unable to load this group.')); }
    finally { setLoading(false); }
  }, [groupId]);

  useEffect(() => { void loadData(); }, [loadData]);

  const visibleTasks = useMemo(() => tasks, [tasks]);

  const removeMember = async () => {
    if (!removingMember) return;
    setBusy(true); setError('');
    try {
      await groupsService.removeMember(groupId, removingMember.id);
      setRemovingMember(null); setNotice('Member removed.'); await loadData();
    } catch (reason) { setError(getTeamApiError(reason, 'Could not remove this member.')); setRemovingMember(null); }
    finally { setBusy(false); }
  };

  const deleteTask = async () => {
    if (!deletingTask) return;
    setBusy(true); setError('');
    try {
      await tasksService.remove(groupId, deletingTask.id);
      setDeletingTask(null); setNotice('Task deleted.'); await loadData();
    } catch (reason) { setError(getTeamApiError(reason, 'Could not delete this task.')); setDeletingTask(null); }
    finally { setBusy(false); }
  };

  const changeStatus = async (task: TaskRecord, status: TaskStatus) => {
    setError('');
    try { await tasksService.updateStatus(groupId, task.id, status); await loadData(); }
    catch (reason) { setError(getTeamApiError(reason, 'Could not update task status.')); }
  };

  if (loading && !group) return <div role="status" style={{ padding: 32 }}>Loading group…</div>;
  if (error && !group) return <div role="alert" style={errorStyle}>{error}<Button variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void loadData()}>Retry</Button></div>;
  if (!group) return <div role="alert" style={errorStyle}>This group is unavailable. <Button variant="secondary" onClick={() => navigate('/team/groups')}>Back to Groups</Button></div>;

  return (
    <div>
      <PageHeader
        title={group.name}
        subtitle={group.description || 'Group details, members, and tasks.'}
        breadcrumbs={[{ label: 'Team' }, { label: 'Groups', to: '/team/groups' }, { label: group.name }]}
        actions={<Button variant="secondary" icon={<ArrowLeft size={15} />} onClick={() => navigate('/team/groups')}>Groups</Button>}
      />
      {error && <div role="alert" style={errorStyle}>{error}<Button size="sm" variant="secondary" onClick={() => setError('')}>Dismiss</Button></div>}
      {notice && <div role="status" style={noticeStyle}>{notice}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 20 }}>
        <Card><div style={metricLabel}>Members</div><div style={metricValue}>{group.member_count}</div></Card>
        <Card><div style={metricLabel}>Created</div><div style={{ fontSize: 15, fontWeight: 600, marginTop: 7 }}>{formatDate(group.created_at)}</div></Card>
        <Card><div style={metricLabel}>Your access</div><div style={{ marginTop: 8 }}><Badge variant={isAdmin ? 'info' : 'neutral'} size="sm">{isAdmin ? 'Administrator' : 'Member'}</Badge></div></Card>
      </div>

      <Card style={{ marginBottom: 20 }}>
        <div style={sectionHeader}><div><h2 style={sectionTitle}>Members</h2><p style={sectionSubtitle}>Names are visible to all group members{isAdmin ? '; email addresses are shown to admins.' : '.'}</p></div>{isAdmin && <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => setAddMembersOpen(true)}>Add Members</Button>}</div>
        {group.members?.length ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 8 }}>
          {group.members.map(member => <div key={member.id} style={memberCard}><div style={{ minWidth: 0 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{member.name}</div>{isAdmin && member.email && <div style={{ marginTop: 3, color: 'var(--text-secondary)', fontSize: 12 }}>{member.email}</div>}</div>{isAdmin && <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} title={`Remove ${member.name}`} aria-label={`Remove ${member.name}`} onClick={() => setRemovingMember({ id: member.user_id, name: member.name })}>Remove</Button>}</div>)}
        </div> : <div style={emptyStyle}><Users size={23} /><span>No members in this group.</span></div>}
      </Card>

      <Card>
        <div style={sectionHeader}><div><h2 style={sectionTitle}>Group Tasks</h2><p style={sectionSubtitle}>{isAdmin ? 'All tasks assigned within this group.' : 'Only tasks assigned to you are shown.'}</p></div>{isAdmin && <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => setCreateTaskOpen(true)}>Create Task</Button>}</div>
        <TaskTable tasks={visibleTasks} groups={[group]} groupId={group.id} isAdmin={isAdmin} currentUserId={user?.id} onEdit={setEditingTask} onDelete={setDeletingTask} onStatusChange={changeStatus} />
      </Card>

      <AddMembersModal groupId={group.id} open={addMembersOpen} onClose={() => setAddMembersOpen(false)} onAdded={() => { setNotice('Members added.'); void loadData(); }} />
      <TaskFormModal open={createTaskOpen} groups={[group]} initialGroupId={group.id} onClose={() => setCreateTaskOpen(false)} onSaved={() => { setNotice('Task created.'); void loadData(); }} />
      <TaskFormModal open={!!editingTask} groups={[group]} initialTask={editingTask} onClose={() => setEditingTask(null)} onSaved={() => { setNotice('Task updated.'); void loadData(); }} />
      <ConfirmDialog open={!!removingMember} title="Remove Group Member" message={`Remove ${removingMember?.name ?? 'this member'} from ${group.name}? If they have assigned tasks, the backend will block removal until those tasks are reassigned or removed.`} confirmLabel="Remove Member" busy={busy} onCancel={() => setRemovingMember(null)} onConfirm={() => void removeMember()} />
      <ConfirmDialog open={!!deletingTask} title="Delete Task" message={`Delete “${deletingTask?.title ?? 'this task'}”? This action cannot be undone.`} confirmLabel="Delete Task" busy={busy} onCancel={() => setDeletingTask(null)} onConfirm={() => void deleteTask()} />
    </div>
  );
}

const metricLabel = { fontSize: 12, color: 'var(--text-secondary)' };
const metricValue = { fontSize: 25, lineHeight: 1.2, fontWeight: 700, marginTop: 6 };
const sectionHeader = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' as const, marginBottom: 14 };
const sectionTitle = { margin: 0, fontSize: 16, fontWeight: 600 };
const sectionSubtitle = { margin: '4px 0 0', fontSize: 12, color: 'var(--text-secondary)' };
const memberCard = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 8, minWidth: 0 };
const emptyStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, padding: 25, color: 'var(--text-secondary)', fontSize: 13 };
const errorStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: 12, marginBottom: 14, borderRadius: 8, background: 'var(--error-bg)', color: 'var(--error)' };
const noticeStyle = { padding: 12, marginBottom: 14, borderRadius: 8, color: 'var(--success)', background: 'var(--success-bg)' };
