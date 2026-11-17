import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { Edit2, Plus, RefreshCw, Shield, Trash2 } from 'lucide-react';

import { useAuthContext } from '@/context/AuthContext';
import { roleService, type RolePayload, type RoleRecord } from '@/services/api';
import { Badge, Button, Modal, PageHeader, TableContainer } from '../../../components/ui';

const EMPTY_FORM: RolePayload = { name: '', code: '', description: '' };

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}

export function UsersRolesPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuthContext();
  const isAdmin = user?.role === 'Admin';
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleRecord | null>(null);
  const [form, setForm] = useState<RolePayload>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingRole, setDeletingRole] = useState<RoleRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const result = await roleService.list();
      setRoles(result);
    } catch (error) {
      setFetchError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void loadRoles();
  }, [isAdmin, loadRoles]);

  const openCreate = () => {
    setEditingRole(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (role: RoleRecord) => {
    setEditingRole(role);
    setForm({ name: role.name, code: role.code, description: role.description ?? '' });
    setFormError('');
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingRole(null);
    setFormError('');
  };

  const saveRole = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    const payload: RolePayload = {
      name: form.name.trim().replace(/\s+/g, ' '),
      code: form.code.trim().toLowerCase(),
      description: form.description?.trim().replace(/\s+/g, ' ') || null,
    };

    if (!payload.name) {
      setFormError('Role name is required.');
      return;
    }
    if (!payload.code) {
      setFormError('Role code is required.');
      return;
    }
    if (!/^[a-z0-9_-]+$/.test(payload.code)) {
      setFormError('Role code may contain only letters, numbers, hyphens, and underscores.');
      return;
    }
    if (roles.some((role) => role.code.toLowerCase() === payload.code && role.id !== editingRole?.id)) {
      setFormError('A role with this code already exists.');
      return;
    }

    setSaving(true);
    try {
      if (editingRole) {
        await roleService.update(editingRole.id, payload);
        setNotice({ type: 'success', message: 'Role updated successfully.' });
      } else {
        await roleService.create(payload);
        setNotice({ type: 'success', message: 'Role created successfully.' });
      }
      setFormOpen(false);
      setEditingRole(null);
      await loadRoles();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingRole) return;
    setDeleting(true);
    setNotice(null);
    try {
      await roleService.delete(deletingRole.id);
      setDeletingRole(null);
      setNotice({ type: 'success', message: 'Role deleted successfully.' });
      await loadRoles();
    } catch (error) {
      setNotice({ type: 'error', message: getErrorMessage(error) });
      setDeletingRole(null);
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading) {
    return <div role="status" style={{ padding: 32 }}>Checking access…</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div>
      <PageHeader
        title="Role Management"
        subtitle="Manage application roles and their details."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Role Management' }]}
        actions={<Button variant="primary" icon={<Plus size={16} />} onClick={openCreate}>Create Role</Button>}
      />

      {notice && (
        <div role="status" style={{ marginBottom: 16, padding: '12px 16px', borderRadius: 8, color: notice.type === 'success' ? 'var(--success)' : 'var(--error)', background: notice.type === 'success' ? 'var(--success-bg)' : 'var(--error-bg)' }}>
          {notice.message}
        </div>
      )}
      {fetchError && (
        <div role="alert" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 14, marginBottom: 16, borderRadius: 8, color: 'var(--error)', background: 'var(--error-bg)' }}>
          <span>{fetchError}</span>
          <Button size="sm" variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void loadRoles()}>Retry</Button>
        </div>
      )}

      <TableContainer>
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <table className="table" style={{ minWidth: 720 }}>
            <thead>
              <tr><th>Role Name</th><th>Role Code</th><th>Description</th><th>Role Type</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 28 }}>Loading roles…</td></tr>
              ) : fetchError ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 28 }}>Roles could not be loaded.</td></tr>
              ) : roles.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 28 }}>No roles found.</td></tr>
              ) : roles.map((role) => (
                <tr key={role.id}>
                  <td style={{ fontWeight: 600 }}>{role.name}</td>
                  <td><code>{role.code}</code></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{role.description || '—'}</td>
                  <td><Badge variant={role.is_system ? 'info' : 'neutral'} size="sm">{role.is_system ? 'System' : 'Custom'}</Badge></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Button size="sm" variant="secondary" icon={<Edit2 size={14} />} onClick={() => openEdit(role)}>Edit</Button>
                      {!role.is_system && (
                        <Button size="sm" variant="danger" icon={<Trash2 size={14} />} onClick={() => setDeletingRole(role)}>Delete</Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </TableContainer>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editingRole ? 'Edit Role' : 'Create Role'}
      >
        <form id="role-management-form" onSubmit={saveRole}>
          {formError && <div role="alert" style={{ padding: 10, marginBottom: 16, borderRadius: 6, color: 'var(--error)', background: 'var(--error-bg)' }}>{formError}</div>}
          <label style={fieldStyle}>Role Name <span aria-hidden="true">*</span>
            <input autoFocus required maxLength={100} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} style={inputStyle} />
          </label>
          <label style={fieldStyle}>Role Code <span aria-hidden="true">*</span>
            <input required maxLength={50} value={form.code} onChange={(event) => setForm((current) => ({ ...current, code: event.target.value }))} style={inputStyle} />
          </label>
          <label style={fieldStyle}>Description
            <textarea maxLength={255} rows={3} value={form.description ?? ''} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} style={{ ...inputStyle, resize: 'vertical' }} />
          </label>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
            <Button variant="secondary" onClick={closeForm} disabled={saving}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : editingRole ? 'Save Changes' : 'Create Role'}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deletingRole)}
        onClose={() => !deleting && setDeletingRole(null)}
        title="Delete Role"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setDeletingRole(null)} disabled={deleting}>Cancel</Button>
            <Button variant="danger" icon={<Trash2 size={14} />} onClick={() => void confirmDelete()} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete Role'}</Button>
          </>
        )}
      >
        <p>Are you sure you want to delete this role? This action cannot be undone.</p>
        {deletingRole && <p style={{ marginTop: 8, color: 'var(--text-secondary)' }}>{deletingRole.name} ({deletingRole.code})</p>}
        <p style={{ display: 'flex', alignItems: 'center', gap: 7, marginTop: 14, color: 'var(--text-secondary)', fontSize: 13 }}><Shield size={15} /> Roles assigned to users cannot be deleted.</p>
      </Modal>
    </div>
  );
}

const fieldStyle = { display: 'flex', flexDirection: 'column' as const, gap: 7, marginBottom: 16, fontSize: 13, fontWeight: 500 };
const inputStyle = { width: '100%', boxSizing: 'border-box' as const, padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 7, background: 'var(--surface)', color: 'var(--text-primary)', font: 'inherit' };
