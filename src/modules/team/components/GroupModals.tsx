import { useEffect, useState, type FormEvent } from 'react';

import { Search, X } from 'lucide-react';

import { Button } from '../../../components/ui';
import { Modal } from '../../../components/feedback/Modal';
import { getTeamApiError } from '../services/errors';
import { groupsService } from '../services/groups.service';
import type { AvailableUser, GroupCreatePayload, GroupRecord, GroupUpdatePayload } from '../types/groups';

const fieldStyle = { width: '100%', boxSizing: 'border-box' as const, padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 7, color: 'var(--text-primary)', background: 'var(--surface)', font: 'inherit' };
const labelStyle = { display: 'grid', gap: 6, marginBottom: 15, fontSize: 13, fontWeight: 500 };
const footerStyle = { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 };
const alertStyle = { padding: 10, marginBottom: 14, borderRadius: 7, color: 'var(--error)', background: 'var(--error-bg)', fontSize: 13 };
const userRowStyle = { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer', fontSize: 13 };
const centerStyle = { padding: 20, textAlign: 'center' as const, color: 'var(--text-secondary)', fontSize: 13 };
const textButtonStyle = { border: 0, background: 'transparent', color: 'var(--orange)', cursor: 'pointer', fontSize: 12 };
const chipStyle = { display: 'inline-flex', alignItems: 'center', gap: 5, border: '1px solid var(--border)', borderRadius: 16, background: 'var(--surface)', padding: '5px 9px', color: 'var(--text-primary)', fontSize: 12, cursor: 'pointer' };

function useAvailableUsers(open: boolean) {
  const [users, setUsers] = useState<AvailableUser[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    groupsService.availableUsers(query.trim() || undefined)
      .then(result => { if (active) { setUsers(result); setError(''); } })
      .catch(reason => { if (active) setError(getTeamApiError(reason, 'Unable to load available users.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, query]);
  return { users, query, setQuery, loading, error };
}

export function CreateGroupModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const available = useAvailableUsers(open);

  useEffect(() => {
    if (!open) {
      setName(''); setDescription(''); setSelected(new Set()); setError('');
    }
  }, [open]);

  const allSelected = available.users.length > 0 && available.users.every(user => selected.has(user.id));
  const toggleAll = () => setSelected(current => {
    const next = new Set(current);
    if (allSelected) available.users.forEach(user => next.delete(user.id));
    else available.users.forEach(user => next.add(user.id));
    return next;
  });
  const toggleUser = (id: number) => setSelected(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError('');
    const cleanName = name.trim().replace(/\s+/g, ' ');
    if (!cleanName) { setError('Group name is required.'); return; }
    setSaving(true);
    try {
      const payload: GroupCreatePayload = { name: cleanName, description: description.trim() || null, member_ids: [...selected] };
      await groupsService.create(payload);
      onCreated(); onClose();
    } catch (reason) {
      setError(getTeamApiError(reason, 'Could not create the group.'));
    } finally { setSaving(false); }
  };

  return (
    <Modal open={open} onClose={() => !saving && onClose()} title="Create Group" width={620}>
      <form onSubmit={submit}>
        {error && <div role="alert" style={alertStyle}>{error}</div>}
        <label style={labelStyle}>Group Name *
          <input required maxLength={255} value={name} onChange={event => setName(event.target.value)} style={fieldStyle} autoFocus />
        </label>
        <label style={labelStyle}>Description
          <textarea maxLength={1000} rows={3} value={description} onChange={event => setDescription(event.target.value)} style={{ ...fieldStyle, resize: 'vertical' }} />
        </label>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Members · {selected.size} selected</span>
          <button type="button" onClick={toggleAll} disabled={!available.users.length} style={textButtonStyle}>{allSelected ? 'Clear visible' : 'Select all visible'}</button>
        </div>
        <div style={{ position: 'relative', marginBottom: 10 }}>
          <Search size={15} style={{ position: 'absolute', top: 11, left: 10, color: 'var(--text-muted)' }} />
          <input value={available.query} onChange={event => available.setQuery(event.target.value)} placeholder="Search users by name or email" style={{ ...fieldStyle, paddingLeft: 34 }} />
        </div>
        {available.error && <div role="alert" style={alertStyle}>{available.error}</div>}
        <div style={{ maxHeight: 190, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
          {available.loading ? <div style={centerStyle}>Loading users…</div> : available.users.length ? available.users.map(user => (
            <label key={user.id} style={userRowStyle}>
              <input type="checkbox" checked={selected.has(user.id)} onChange={() => toggleUser(user.id)} />
              <span style={{ minWidth: 0 }}><span style={{ display: 'block', fontWeight: 500 }}>{user.name}</span><span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{user.email}</span></span>
            </label>
          )) : <div style={centerStyle}>No available users found.</div>}
        </div>
        {!!selected.size && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>{[...selected].map(id => {
          const user = available.users.find(item => item.id === id);
          return <button key={id} type="button" onClick={() => toggleUser(id)} style={chipStyle}>{user?.name ?? `User ${id}`} <X size={13} /></button>;
        })}</div>}
        <div style={footerStyle}>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={saving || !name.trim()}>{saving ? 'Creating…' : 'Create Group'}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function EditGroupModal({ group, onClose, onUpdated }: { group: GroupRecord | null; onClose: () => void; onUpdated: () => void }) {
  const [name, setName] = useState(group?.name ?? '');
  const [description, setDescription] = useState(group?.description ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { setName(group?.name ?? ''); setDescription(group?.description ?? ''); setError(''); }, [group]);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (!group) return;
    setSaving(true); setError('');
    try {
      const payload: GroupUpdatePayload = { name: name.trim().replace(/\s+/g, ' '), description: description.trim() || null };
      if (!payload.name) { setError('Group name is required.'); return; }
      await groupsService.update(group.id, payload); onUpdated(); onClose();
    } catch (reason) { setError(getTeamApiError(reason, 'Could not update the group.')); }
    finally { setSaving(false); }
  };
  return (
    <Modal open={!!group} onClose={() => !saving && onClose()} title="Edit Group">
      <form onSubmit={submit}>
        {error && <div role="alert" style={alertStyle}>{error}</div>}
        <label style={labelStyle}>Group Name *<input required maxLength={255} value={name} onChange={event => setName(event.target.value)} style={fieldStyle} autoFocus /></label>
        <label style={labelStyle}>Description<textarea rows={3} maxLength={1000} value={description} onChange={event => setDescription(event.target.value)} style={{ ...fieldStyle, resize: 'vertical' }} /></label>
        <div style={footerStyle}><Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button><Button variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</Button></div>
      </form>
    </Modal>
  );
}

export function AddMembersModal({ groupId, open, onClose, onAdded }: { groupId: number | null; open: boolean; onClose: () => void; onAdded: () => void }) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<AvailableUser[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    let active = true; setLoading(true);
    groupsService.availableUsers(query.trim() || undefined)
      .then(result => { if (active) setUsers(result); })
      .catch(reason => { if (active) setError(getTeamApiError(reason, 'Unable to load users.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [open, query]);
  const submit = async (event: FormEvent) => {
    event.preventDefault(); if (groupId === null || !selected.size) return;
    setSaving(true); setError('');
    try { await groupsService.addMembers(groupId, { user_ids: [...selected] }); onAdded(); onClose(); }
    catch (reason) { setError(getTeamApiError(reason, 'Could not add members.')); }
    finally { setSaving(false); }
  };
  return (
    <Modal open={open} onClose={() => !saving && onClose()} title="Add Members">
      <form onSubmit={submit}>
        {error && <div role="alert" style={alertStyle}>{error}</div>}
        <div style={{ fontSize: 13, marginBottom: 10 }}>Selected: {selected.size}</div>
        <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search users" style={{ ...fieldStyle, marginBottom: 10 }} />
        <div style={{ maxHeight: 250, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
          {loading ? <div style={centerStyle}>Loading users…</div> : users.length ? users.map(user => <label key={user.id} style={userRowStyle}><input type="checkbox" checked={selected.has(user.id)} onChange={() => setSelected(current => { const next = new Set(current); next.has(user.id) ? next.delete(user.id) : next.add(user.id); return next; })} /><span><span style={{ display: 'block' }}>{user.name}</span><span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{user.email}</span></span></label>) : <div style={centerStyle}>No users found.</div>}
        </div>
        <div style={footerStyle}><Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button><Button variant="primary" type="submit" disabled={saving || !selected.size}>{saving ? 'Adding…' : 'Add Selected'}</Button></div>
      </form>
    </Modal>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', busy = false, onCancel, onConfirm }: { open: boolean; title: string; message: string; confirmLabel?: string; busy?: boolean; onCancel: () => void; onConfirm: () => void }) {
  return <Modal open={open} onClose={() => !busy && onCancel()} title={title}>
    <p style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>{message}</p>
    <div style={footerStyle}><Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button><Button variant="danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</Button></div>
  </Modal>;
}

export const teamFormStyles = { field: fieldStyle, label: labelStyle, footer: footerStyle, alert: alertStyle };
