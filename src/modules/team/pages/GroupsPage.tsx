import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Edit2, Plus, Search, Trash2, Users } from 'lucide-react';

import { Badge, Button, Card, PageHeader, TableContainer } from '../../../components/ui';
import { useAuthContext } from '@/context/AuthContext';
import { groupsService } from '../services/groups.service';
import { getTeamApiError } from '../services/errors';
import type { GroupRecord } from '../types/groups';
import { ConfirmDialog, CreateGroupModal, EditGroupModal } from '../components/GroupModals';

export function GroupsPage() {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'Admin';
  const [groups, setGroups] = useState<GroupRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<GroupRecord | null>(null);
  const [deleting, setDeleting] = useState<GroupRecord | null>(null);
  const [deletingBusy, setDeletingBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const loadGroups = useCallback(async () => {
    setLoading(true); setError('');
    try { setGroups(await groupsService.list()); }
    catch (reason) { setError(getTeamApiError(reason, 'Unable to load groups.')); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadGroups(); }, [loadGroups]);

  const filteredGroups = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return groups;
    return groups.filter(group => group.name.toLowerCase().includes(term) || (group.description ?? '').toLowerCase().includes(term));
  }, [groups, query]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletingBusy(true); setError(''); setNotice('');
    try {
      await groupsService.remove(deleting.id);
      setDeleting(null); setNotice('Group deleted successfully.'); await loadGroups();
    } catch (reason) { setError(getTeamApiError(reason, 'Could not delete this group.')); setDeleting(null); }
    finally { setDeletingBusy(false); }
  };

  return (
    <div>
      <PageHeader
        title="Groups"
        subtitle="Organize team members and collaborate on group tasks."
        breadcrumbs={[{ label: 'Team' }, { label: 'Groups' }]}
        actions={isAdmin ? <Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>Create Group</Button> : undefined}
      />
      {notice && <div role="status" style={noticeStyle}>{notice}</div>}
      {error && <div role="alert" style={errorStyle}><span>{error}</span><Button size="sm" variant="secondary" onClick={() => void loadGroups()}>Retry</Button></div>}
      <div style={{ position: 'relative', marginBottom: 16, maxWidth: 380 }}>
        <Search size={16} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--text-muted)' }} />
        <input aria-label="Search groups" className="input" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search groups by name…" style={{ width: '100%', paddingLeft: 36 }} />
      </div>
      <Card pad={false}>
        <TableContainer>
          <div style={{ width: '100%', overflowX: 'auto' }}>
            <table className="table" style={{ minWidth: 700 }}>
              <thead><tr><th>Group Name</th><th>Description</th><th>Members</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>
                {loading ? <tr><td colSpan={5} style={centerCell}>Loading groups…</td></tr> : filteredGroups.length === 0 ? (
                  <tr><td colSpan={5} style={centerCell}><div style={{ display: 'grid', justifyItems: 'center', gap: 8 }}><Users size={28} color="var(--text-muted)" /><strong>{query ? 'No matching groups' : 'No groups yet'}</strong><span style={{ color: 'var(--text-secondary)' }}>{query ? 'Try a different search.' : isAdmin ? 'Create a group to organize your team.' : 'You are not currently a member of any groups.'}</span></div></td></tr>
                ) : filteredGroups.map(group => (
                  <tr key={group.id}>
                    <td style={{ fontWeight: 600 }}><Link to={`/team/groups/${group.id}`} style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>{group.name}</Link></td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: 320 }}>{group.description || '—'}</td>
                    <td><Badge variant="neutral" size="sm">{group.member_count}</Badge></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{formatDate(group.created_at)}</td>
                    <td><div style={{ display: 'flex', gap: 7, alignItems: 'center' }}>
                      <Button size="sm" variant="secondary" onClick={() => navigate(`/team/groups/${group.id}`)}>View</Button>
                      {isAdmin && <><Button size="sm" variant="ghost" icon={<Edit2 size={14} />} title="Edit group" onClick={() => setEditing(group)}>Edit</Button><Button size="sm" variant="danger" icon={<Trash2 size={14} />} title="Delete group" onClick={() => setDeleting(group)}>Delete</Button></>}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TableContainer>
      </Card>
      <CreateGroupModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={() => { setNotice('Group created successfully.'); void loadGroups(); }} />
      <EditGroupModal group={editing} onClose={() => setEditing(null)} onUpdated={() => { setNotice('Group updated successfully.'); void loadGroups(); }} />
      <ConfirmDialog open={!!deleting} title="Delete Group" message={`Delete “${deleting?.name ?? 'this group'}”? Group tasks and memberships will also be deleted. This cannot be undone.`} confirmLabel="Delete Group" busy={deletingBusy} onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()} />
    </div>
  );
}

function formatDate(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString();
}
const centerCell = { textAlign: 'center' as const, padding: '42px 16px', color: 'var(--text-secondary)' };
const errorStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: 12, marginBottom: 14, borderRadius: 8, color: 'var(--error)', background: 'var(--error-bg)' };
const noticeStyle = { padding: 12, marginBottom: 14, borderRadius: 8, color: 'var(--success)', background: 'var(--success-bg)' };
