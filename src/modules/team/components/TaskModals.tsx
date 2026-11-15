import { useEffect, useMemo, useState, type FormEvent } from 'react';

import { Button } from '../../../components/ui';
import { Modal } from '../../../components/feedback/Modal';
import { getTeamApiError } from '../services/errors';
import { groupsService } from '../services/groups.service';
import { tasksService } from '../services/tasks.service';
import type { GroupMember, GroupRecord } from '../types/groups';
import type { TaskCreatePayload, TaskPriority, TaskRecord, TaskStatus, TaskUpdatePayload } from '../types/tasks';
import { teamFormStyles } from './GroupModals';

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'blocked', 'done', 'cancelled'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

type TaskFormProps = {
  open: boolean;
  groups: GroupRecord[];
  initialTask?: TaskRecord | null;
  initialGroupId?: number;
  onClose: () => void;
  onSaved: (groupId: number) => void;
};

export function TaskFormModal({ open, groups, initialTask = null, initialGroupId, onClose, onSaved }: TaskFormProps) {
  const editing = Boolean(initialTask);
  const [groupId, setGroupId] = useState<number | ''>(initialTask?.group_id ?? initialGroupId ?? '');
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [assignedTo, setAssignedTo] = useState<number | ''>(initialTask?.assigned_to ?? '');
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status ?? 'todo');
  const [priority, setPriority] = useState<TaskPriority>(initialTask?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState(initialTask?.due_date ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setGroupId(initialTask?.group_id ?? initialGroupId ?? '');
    setTitle(initialTask?.title ?? '');
    setDescription(initialTask?.description ?? '');
    setAssignedTo(initialTask?.assigned_to ?? '');
    setStatus(initialTask?.status ?? 'todo');
    setPriority(initialTask?.priority ?? 'medium');
    setDueDate(initialTask?.due_date ?? '');
    setError('');
  }, [initialTask, initialGroupId, open]);

  useEffect(() => {
    if (!open || groupId === '') { setMembers([]); return; }
    let active = true;
    setLoadingMembers(true);
    groupsService.get(Number(groupId))
      .then(group => { if (active) setMembers(group.members ?? []); })
      .catch(reason => { if (active) setError(getTeamApiError(reason, 'Unable to load this group’s members.')); })
      .finally(() => { if (active) setLoadingMembers(false); });
    return () => { active = false; };
  }, [groupId, open]);

  const groupOptions = useMemo(() => groups, [groups]);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('');
    const cleanTitle = title.trim().replace(/\s+/g, ' ');
    if (!editing && groupId === '') { setError('Select a group.'); return; }
    if (!cleanTitle) { setError('Task title is required.'); return; }
    if (assignedTo !== '' && !members.some(member => member.user_id === Number(assignedTo))) {
      setError('Assignee must belong to the selected group.'); return;
    }
    setSaving(true);
    const resolvedGroupId = editing ? initialTask!.group_id : Number(groupId);
    try {
      if (editing) {
        const payload: TaskUpdatePayload = {
          title: cleanTitle,
          description: description.trim() || null,
          priority,
          due_date: dueDate || null,
        };
        await tasksService.update(resolvedGroupId, initialTask!.id, payload);
        if (assignedTo !== initialTask!.assigned_to) {
          await tasksService.updateAssignee(resolvedGroupId, initialTask!.id, assignedTo === '' ? null : Number(assignedTo));
        }
      } else {
        const payload: TaskCreatePayload = {
          title: cleanTitle,
          description: description.trim() || null,
          assigned_to: assignedTo === '' ? null : Number(assignedTo),
          status,
          priority,
          due_date: dueDate || null,
        };
        await tasksService.create(resolvedGroupId, payload);
      }
      onSaved(resolvedGroupId);
      onClose();
    } catch (reason) {
      setError(getTeamApiError(reason, editing ? 'Could not update the task.' : 'Could not create the task.'));
    } finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={() => !saving && onClose()} title={editing ? 'Edit Task' : 'Create Task'} width={600}>
      <form onSubmit={submit}>
        {error && <div role="alert" style={teamFormStyles.alert}>{error}</div>}
        {!editing && <label style={teamFormStyles.label}>Group *
          <select required value={groupId} onChange={event => { setGroupId(event.target.value ? Number(event.target.value) : ''); setAssignedTo(''); }} style={teamFormStyles.field}>
            <option value="">Select a group</option>{groupOptions.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
          </select>
        </label>}
        <label style={teamFormStyles.label}>Task Title *<input required maxLength={255} value={title} onChange={event => setTitle(event.target.value)} style={teamFormStyles.field} autoFocus /></label>
        <label style={teamFormStyles.label}>Description<textarea rows={3} value={description} onChange={event => setDescription(event.target.value)} style={{ ...teamFormStyles.field, resize: 'vertical' }} /></label>
        <label style={teamFormStyles.label}>Assign To
          <select value={assignedTo} onChange={event => setAssignedTo(event.target.value ? Number(event.target.value) : '')} disabled={groupId === '' || loadingMembers} style={teamFormStyles.field}>
            <option value="">Unassigned</option>{members.map(member => <option key={member.user_id} value={member.user_id}>{member.name}</option>)}
          </select>
          {loadingMembers && <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Loading group members…</span>}
        </label>
        {!editing && <label style={teamFormStyles.label}>Initial Status
          <select value={status} onChange={event => setStatus(event.target.value as TaskStatus)} style={teamFormStyles.field}>{STATUSES.map(value => <option key={value} value={value}>{value.replace(/_/g, ' ')}</option>)}</select>
        </label>}
        <label style={teamFormStyles.label}>Priority
          <select value={priority} onChange={event => setPriority(event.target.value as TaskPriority)} style={teamFormStyles.field}>{PRIORITIES.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select>
        </label>
        <label style={teamFormStyles.label}>Due Date<input type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} style={teamFormStyles.field} /></label>
        <div style={teamFormStyles.footer}><Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button><Button variant="primary" type="submit" disabled={saving || (!editing && groupId === '')}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Task'}</Button></div>
      </form>
    </Modal>
  );
}
