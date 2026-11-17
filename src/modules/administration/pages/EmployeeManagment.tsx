
import {
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
  type FormEvent,
} from 'react';

import {
  Plus,
  Search,
  Users,
  UserCheck,
  UserX,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  KeyRound,
  ToggleRight,
} from 'lucide-react';

import {
  Card,
  PageHeader,
  Badge,
  Button,
  TableContainer,
} from '../../../components/ui';

import {
  employeeService,
  type Employee,
  type EmployeeRole,
  type EmployeeStatus,
  type EmployeeListResponse,
} from '../../../services/api/employee.service';

const ROLES: EmployeeRole[] = [
  'Admin',
  'Operational Lead',
  'Reviewer',
  'Associate',
];

const PAGE_SIZE = 10;

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--white)',
  color: 'var(--text-primary)',
  fontSize: 13,
  outline: 'none',
  boxSizing: 'border-box',
};

const primaryButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
  padding: '10px 16px',
  border: 'none',
  borderRadius: 'var(--radius-md)',
  background: 'var(--orange)',
  color: 'var(--text-inverse)',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
};

const secondaryButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
  padding: '9px 14px',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--white)',
  color: 'var(--text-primary)',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
};

const iconButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 34,
  height: 34,
  padding: 0,
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-md)',
  background: 'var(--white)',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
};

const labelStyle: CSSProperties = {
  display: 'block',
  marginBottom: 7,
  fontSize: 12,
  fontWeight: 500,
  color: 'var(--text-secondary)',
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

function formatDate(date: string): string {
  if (!date) return '—';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  zIndex?: number;
}

function Modal({
  title,
  onClose,
  children,
  zIndex = 1000,
}: ModalProps) {
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex,
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--white)',
          borderRadius: 'var(--radius-xl)',
          padding: 24,
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 22,
          }}
        >
          <h2 style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'flex',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  description,
  icon,
  variant,
}: {
  label: string;
  value: number;
  description: string;
  icon: ReactNode;
  variant: 'info' | 'success' | 'warning';
}) {
  const backgroundMap = {
    info: 'var(--info-bg)',
    success: 'var(--success-bg)',
    warning: 'var(--warning-bg)',
  };

  const colorMap = {
    info: 'var(--info)',
    success: 'var(--success)',
    warning: 'var(--warning)',
  };

  return (
    <Card>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
              marginBottom: 5,
            }}
          >
            {label}
          </div>

          <div
            style={{
              fontSize: 28,
              fontWeight: 600,
              fontFamily: 'var(--mono)',
            }}
            className="tabular"
          >
            {value}
          </div>
        </div>

        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 'var(--radius-md)',
            background: backgroundMap[variant],
            color: colorMap[variant],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </div>
      </div>

      <div
        style={{
          marginTop: 8,
          fontSize: 12,
          color: 'var(--text-muted)',
        }}
      >
        {description}
      </div>
    </Card>
  );
}

export function EmployeeManagment() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [page, setPage] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);

  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const [statusConfirmation, setStatusConfirmation] =
    useState<Employee | null>(null);

  const [confirmingStatus, setConfirmingStatus] = useState(false);
  const [confirmRoleUpdate, setConfirmRoleUpdate] = useState(false);

  const [passwordEmployee, setPasswordEmployee] =
    useState<Employee | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [roleDraft, setRoleDraft] =
    useState<EmployeeRole>('Associate');

  const [roleUpdating, setRoleUpdating] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Associate' as EmployeeRole,
    password: '',
  });

  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  // Fetch employees
  useEffect(() => {
    let cancelled = false;

    const fetchEmployees = async () => {
      setLoading(true);
      setError('');

      try {
        const response: EmployeeListResponse =
          await employeeService.getEmployees({
            search: search.trim() || undefined,
            role: (roleFilter || undefined) as EmployeeRole | undefined,
            status: (statusFilter || undefined) as EmployeeStatus | undefined,
            limit: PAGE_SIZE,
            offset: page * PAGE_SIZE,
          });

        if (!cancelled) {
          setEmployees(response.items);
          setTotal(response.total);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
          setEmployees([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const timer = window.setTimeout(fetchEmployees, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [search, roleFilter, statusFilter, page, refreshKey]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const activeCount = employees.filter(
    (employee) => employee.account_status === 'Active'
  ).length;

  const disabledCount = employees.filter(
    (employee) => employee.account_status === 'Disabled'
  ).length;

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleRoleFilter = (value: string) => {
    setRoleFilter(value);
    setPage(0);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(0);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'Associate',
      password: '',
    });

    setFormError('');
  };

  // Create employee
  const handleCreateEmployee = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setFormError('');

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const password = formData.password;

    if (name.length < 2) {
      setFormError('Full name must contain at least 2 characters.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!phone) {
      setFormError('Phone number is required.');
      return;
    }

    if (password.length < 8) {
      setFormError('Initial password must contain at least 8 characters.');
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setFormError('Password must not exceed 72 UTF-8 bytes.');
      return;
    }

    setCreating(true);

    try {
      await employeeService.createEmployee({
        name,
        email,
        phone,
        role: formData.role,
        password,
      });

      setShowAddModal(false);
      resetForm();

      setPage(0);
      setRefreshKey((previous) => previous + 1);

      setSuccess('Employee created successfully.');
      window.setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  // Activate or disable employee
  const handleStatusChange = async () => {
    if (!statusConfirmation) return;

    const employee = statusConfirmation;
    const newStatus = employee.account_status !== 'Active';

    setConfirmingStatus(true);
    setActionLoading(employee.id);
    setError('');
    setSuccess('');

    try {
      await employeeService.updateEmployeeStatus(
        employee.id,
        newStatus
      );

      setSuccess(
        newStatus
          ? 'Employee activated successfully.'
          : 'Employee deactivated successfully.'
      );

      setStatusConfirmation(null);
      setRefreshKey((previous) => previous + 1);

      window.setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(getErrorMessage(err));
      setStatusConfirmation(null);
    } finally {
      setActionLoading(null);
      setConfirmingStatus(false);
    }
  };

  // Update employee password
  const handlePasswordUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!passwordEmployee) return;

    setPasswordError('');

    if (newPassword.length < 8) {
      setPasswordError('Password must contain at least 8 characters.');
      return;
    }

    if (new TextEncoder().encode(newPassword).length > 72) {
      setPasswordError('Password must not exceed 72 UTF-8 bytes.');
      return;
    }

    setUpdatingPassword(true);
    setError('');

    try {
      await employeeService.updateEmployeePassword(
        passwordEmployee.id,
        newPassword
      );

      setPasswordEmployee(null);
      setNewPassword('');
      setSuccess('Employee password updated successfully.');

      window.setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setPasswordError(getErrorMessage(err));
    } finally {
      setUpdatingPassword(false);
    }
  };

  // Update employee role
  const handleRoleChange = async () => {
    if (!selectedEmployee) return;

    if (roleDraft === selectedEmployee.role) {
      setError('Please select a different role.');
      return;
    }

    setRoleUpdating(true);
    setError('');

    try {
      await employeeService.updateEmployeeRole(
        selectedEmployee.id,
        roleDraft
      );

      setConfirmRoleUpdate(false);
      setSelectedEmployee(null);

      setSuccess('Employee role updated successfully.');
      setRefreshKey((previous) => previous + 1);

      window.setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(getErrorMessage(err));
      setConfirmRoleUpdate(false);
    } finally {
      setRoleUpdating(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Employee Management"
        subtitle="Manage employee accounts, assigned roles and account status."
        breadcrumbs={[
          { label: 'Administration' },
          { label: 'Employee Management' },
        ]}
        actions={
          <button
            type="button"
            style={primaryButtonStyle}
            onClick={() => {
              resetForm();
              setError('');
              setShowAddModal(true);
            }}
          >
            <Plus size={16} />
            Add Employee
          </button>
        }
      />

      {/* Employee summary cards */}
      <div
        className="employee-metrics-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <style>{`
          @media (max-width: 900px) {
            .employee-metrics-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            }
          }

          @media (max-width: 560px) {
            .employee-metrics-grid {
              grid-template-columns: minmax(0, 1fr) !important;
            }
          }

          .employee-action-button:hover:not(:disabled) {
            background: var(--surface-2);
            border-color: var(--border-strong);
          }

          .employee-action-button:focus-visible {
            outline: 2px solid var(--orange);
            outline-offset: 2px;
          }

          .employee-action-button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .employee-status-checkbox {
            appearance: none;
            -webkit-appearance: none;
            width: 18px;
            height: 18px;
            border: 1.5px solid var(--border-strong);
            border-radius: 4px;
            background: var(--white);
            cursor: pointer;
            display: inline-grid;
            place-content: center;
            margin: 0;
            transition: background 0.15s ease, border-color 0.15s ease;
          }

          .employee-status-checkbox:checked {
            background: var(--success);
            border-color: var(--success);
          }

          .employee-status-checkbox:checked::after {
            content: '';
            width: 9px;
            height: 5px;
            border-left: 2px solid white;
            border-bottom: 2px solid white;
            transform: rotate(-45deg);
            margin-top: -2px;
          }

          .employee-status-checkbox:focus-visible {
            outline: 2px solid var(--orange);
            outline-offset: 3px;
          }

          .employee-status-checkbox:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }
        `}</style>

        <MetricCard
          label="Total Employees"
          value={total}
          description="Employees matching current filters"
          icon={<Users size={18} />}
          variant="info"
        />

        <MetricCard
          label="Active Employees"
          value={activeCount}
          description="On the currently loaded page"
          icon={<UserCheck size={18} />}
          variant="success"
        />

        <MetricCard
          label="Disabled Employees"
          value={disabledCount}
          description="On the currently loaded page"
          icon={<UserX size={18} />}
          variant="warning"
        />
      </div>

      {/* Success message */}
      {success && (
        <div
          role="status"
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--success-bg)',
            color: 'var(--success)',
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {success}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          role="alert"
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--error-bg)',
            color: 'var(--error)',
            fontSize: 13,
            marginBottom: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setRefreshKey((previous) => previous + 1)}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--error)',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Employee table and filters */}
      <Card pad={false}>
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h3 style={{ fontSize: 15, margin: 0 }}>
              Employees
            </h3>

            <p
              style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                margin: '4px 0 0',
              }}
            >
              {total} employee{total !== 1 ? 's' : ''} registered
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              color: 'var(--text-muted)',
            }}
          >
            <Briefcase size={15} />
            Employee directory
          </div>
        </div>

        {/* Search and filters */}
        <div
          style={{
            padding: '16px 20px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div
            style={{
              flex: '1 1 240px',
              position: 'relative',
            }}
          >
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />

            <input
              type="search"
              placeholder="Search by name, email or phone..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              style={{
                ...inputStyle,
                paddingLeft: 36,
              }}
              aria-label="Search employees"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => handleRoleFilter(event.target.value)}
            style={{
              ...inputStyle,
              width: 'auto',
              minWidth: 160,
            }}
            aria-label="Filter by role"
          >
            <option value="">All Roles</option>

            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => handleStatusFilter(event.target.value)}
            style={{
              ...inputStyle,
              width: 'auto',
              minWidth: 140,
            }}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Disabled">Disabled</option>
          </select>

          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={() => {
              setSearch('');
              setRoleFilter('');
              setStatusFilter('');
              setPage(0);
            }}
          >
            Clear Filters
          </button>
        </div>

        {/* Employee actions legend */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 20,
            padding: '12px 20px',
            background: 'var(--surface-secondary, #f8fafc)',
            borderBottom: '1px solid var(--border)',
            fontSize: 12,
            color: 'var(--text-secondary)',
          }}
        >
          <span
            style={{
              fontWeight: 600,
              color: 'var(--text-primary)',
            }}
          >
            Employee Actions:
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <Eye size={15} />
            View / Edit Role
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <ToggleRight size={17} color="var(--success)" />
            Activate / Deactivate
          </span>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
            }}
          >
            <KeyRound size={15} color="var(--orange-deep)" />
            Change Password
          </span>
        </div>

        {/* Employee table */}
        <TableContainer>
          <table className="table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Full Name</th>
                <th>Email Address</th>
                <th>Phone Number</th>
                <th>Assigned Role</th>
                <th>Account Status</th>
                <th>Date Joined</th>
                <th>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Briefcase size={14} />
                    Employee Actions
                  </span>
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      textAlign: 'center',
                      padding: 36,
                      color: 'var(--text-muted)',
                    }}
                  >
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      textAlign: 'center',
                      padding: 36,
                      color: 'var(--text-muted)',
                    }}
                  >
                    No employees found.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td
                      style={{
                        fontFamily: 'var(--mono)',
                        fontSize: 12,
                        fontWeight: 500,
                      }}
                    >
                      {employee.id}
                    </td>

                    <td style={{ fontWeight: 500 }}>
                      {employee.name}
                    </td>

                    <td style={{ fontSize: 12 }}>
                      {employee.email}
                    </td>

                    <td style={{ fontSize: 12 }}>
                      {employee.phone || '—'}
                    </td>

                    <td>{employee.role}</td>

                    <td>
                      <Badge
                        variant={
                          employee.account_status === 'Active'
                            ? 'success'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {employee.account_status}
                      </Badge>
                    </td>

                    <td
                      style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {formatDate(employee.date_joined)}
                    </td>

                    <td>
                      <div
                        style={{
                          display: 'flex',
                          gap: 10,
                          alignItems: 'center',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEmployee(employee);
                            setRoleDraft(employee.role);
                            setError('');
                          }}
                          aria-label={`View and update ${employee.name}`}
                          title="View and update role"
                          className="employee-action-button"
                          style={iconButtonStyle}
                        >
                          <Eye size={16} />
                        </button>

                        {/* Checked = Active, Unchecked = Disabled */}
                        <label
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 34,
                            height: 34,
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            background: 'var(--white)',
                            cursor:
                              actionLoading === employee.id
                                ? 'not-allowed'
                                : 'pointer',
                          }}
                          title={
                            employee.account_status === 'Active'
                              ? 'Deactivate employee'
                              : 'Activate employee'
                          }
                        >
                          <input
                            type="checkbox"
                            className="employee-status-checkbox"
                            checked={employee.account_status === 'Active'}
                            disabled={actionLoading === employee.id}
                            aria-label={
                              employee.account_status === 'Active'
                                ? `Deactivate ${employee.name}`
                                : `Activate ${employee.name}`
                            }
                            onChange={() => {
                              setStatusConfirmation(employee);
                            }}
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            setPasswordEmployee(employee);
                            setNewPassword('');
                            setPasswordError('');
                          }}
                          aria-label={`Change password for ${employee.name}`}
                          title="Change password"
                          className="employee-action-button"
                          style={{
                            ...iconButtonStyle,
                            color: 'var(--orange-deep)',
                          }}
                        >
                          <KeyRound size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </TableContainer>

        {/* Pagination */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <span
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
            }}
          >
            Showing {total === 0 ? 0 : page * PAGE_SIZE + 1}–
            {Math.min((page + 1) * PAGE_SIZE, total)} of {total} employees
          </span>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              disabled={page === 0 || loading}
              onClick={() => setPage((previous) => previous - 1)}
              style={{
                ...secondaryButtonStyle,
                padding: '7px 10px',
                opacity: page === 0 || loading ? 0.5 : 1,
                cursor: page === 0 || loading ? 'not-allowed' : 'pointer',
              }}
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <span
              style={{
                fontSize: 12,
                color: 'var(--text-secondary)',
                padding: '0 6px',
              }}
            >
              Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page + 1 >= totalPages || loading}
              onClick={() => setPage((previous) => previous + 1)}
              style={{
                ...secondaryButtonStyle,
                padding: '7px 10px',
                opacity: page + 1 >= totalPages || loading ? 0.5 : 1,
                cursor:
                  page + 1 >= totalPages || loading
                    ? 'not-allowed'
                    : 'pointer',
              }}
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </Card>

      {/* Status Confirmation Modal */}
      {statusConfirmation && (
        <Modal
          title={
            statusConfirmation.account_status === 'Active'
              ? 'Deactivate Employee'
              : 'Activate Employee'
          }
          onClose={() => {
            if (!confirmingStatus) {
              setStatusConfirmation(null);
            }
          }}
          zIndex={1100}
        >
          <div>
            <p
              style={{
                margin: '0 0 20px',
                color: 'var(--text-secondary)',
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              Are you sure you want to{' '}
              {statusConfirmation.account_status === 'Active'
                ? 'deactivate'
                : 'activate'}{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {statusConfirmation.name}
              </strong>
              ?
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <Button
                variant="secondary"
                disabled={confirmingStatus}
                onClick={() => setStatusConfirmation(null)}
              >
                Cancel
              </Button>

              <Button
                variant={
                  statusConfirmation.account_status === 'Active'
                    ? 'danger'
                    : 'primary'
                }
                disabled={confirmingStatus}
                onClick={handleStatusChange}
              >
                {confirmingStatus
                  ? 'Updating…'
                  : statusConfirmation.account_status === 'Active'
                    ? 'Deactivate'
                    : 'Activate'}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
        <Modal
          title="Add New Employee"
          onClose={() => {
            if (!creating) {
              setShowAddModal(false);
            }
          }}
        >
          <form onSubmit={handleCreateEmployee}>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle} htmlFor="employee-name">
                Full Name *
              </label>

              <input
                id="employee-name"
                type="text"
                required
                minLength={2}
                maxLength={255}
                placeholder="Enter full name"
                value={formData.name}
                onChange={(event) =>
                  setFormData({ ...formData, name: event.target.value })
                }
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle} htmlFor="employee-email">
                Email Address *
              </label>

              <input
                id="employee-email"
                type="email"
                required
                maxLength={255}
                placeholder="employee@example.com"
                value={formData.email}
                onChange={(event) =>
                  setFormData({ ...formData, email: event.target.value })
                }
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle} htmlFor="employee-phone">
                Phone Number *
              </label>

              <input
                id="employee-phone"
                type="tel"
                required
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={(event) =>
                  setFormData({ ...formData, phone: event.target.value })
                }
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle} htmlFor="employee-role">
                Assigned Role *
              </label>

              <select
                id="employee-role"
                value={formData.role}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    role: event.target.value as EmployeeRole,
                  })
                }
                style={inputStyle}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle} htmlFor="employee-password">
                Initial Password *
              </label>

              <input
                id="employee-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={(event) =>
                  setFormData({ ...formData, password: event.target.value })
                }
                style={inputStyle}
              />

              <p
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  margin: '6px 0 0',
                }}
              >
                Minimum 8 characters. Maximum 72 UTF-8 bytes.
                The backend securely hashes the password.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                style={{
                  background: 'var(--error-bg)',
                  color: 'var(--error)',
                  padding: 10,
                  borderRadius: 'var(--radius-md)',
                  fontSize: 12,
                  marginBottom: 16,
                }}
              >
                {formError}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 10,
              }}
            >
              <button
                type="button"
                disabled={creating}
                style={secondaryButtonStyle}
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creating}
                style={{
                  ...primaryButtonStyle,
                  opacity: creating ? 0.6 : 1,
                  cursor: creating ? 'not-allowed' : 'pointer',
                }}
              >
                {creating ? 'Creating...' : 'Create Employee'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Change Employee Password Modal */}
      {passwordEmployee && (
        <Modal
          title="Change Employee Password"
          onClose={() => {
            if (!updatingPassword) {
              setPasswordEmployee(null);
              setNewPassword('');
              setPasswordError('');
            }
          }}
        >
          <form onSubmit={handlePasswordUpdate}>
            <p
              style={{
                margin: '0 0 16px',
                color: 'var(--text-secondary)',
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              Set a new password for{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {passwordEmployee.name}
              </strong>.
            </p>

            <div style={{ marginBottom: 16 }}>
              <label
                style={labelStyle}
                htmlFor="employee-new-password"
              >
                New Password
              </label>

              <input
                id="employee-new-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                style={inputStyle}
              />

              <p
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  margin: '6px 0 0',
                }}
              >
                Minimum 8 characters. Maximum 72 UTF-8 bytes.
                The password is securely hashed before storage.
              </p>
            </div>

            {passwordError && (
              <div
                role="alert"
                style={{
                  background: 'var(--error-bg)',
                  color: 'var(--error)',
                  padding: 10,
                  borderRadius: 'var(--radius-md)',
                  fontSize: 12,
                  marginBottom: 16,
                }}
              >
                {passwordError}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <Button
                variant="secondary"
                disabled={updatingPassword}
                onClick={() => {
                  setPasswordEmployee(null);
                  setNewPassword('');
                  setPasswordError('');
                }}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                type="submit"
                disabled={updatingPassword}
              >
                {updatingPassword ? 'Updating…' : 'Update Password'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirm Employee Role Update Modal */}
      {confirmRoleUpdate && selectedEmployee && (
        <Modal
          title="Confirm Role Update"
          onClose={() => {
            if (!roleUpdating) {
              setConfirmRoleUpdate(false);
            }
          }}
          zIndex={1100}
        >
          <div>
            <p
              style={{
                margin: '0 0 16px',
                color: 'var(--text-secondary)',
                fontSize: 13,
                lineHeight: 1.6,
              }}
            >
              Confirm the role change for{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {selectedEmployee.name}
              </strong>.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto 1fr',
                alignItems: 'center',
                gap: 12,
                padding: 14,
                marginBottom: 20,
                background: 'var(--surface-secondary, #f8fafc)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <div>
                <div style={{ ...labelStyle, marginBottom: 4 }}>
                  Current role
                </div>

                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}
                >
                  {selectedEmployee.role}
                </div>
              </div>

              <span
                aria-hidden="true"
                style={{ color: 'var(--text-muted)' }}
              >
                →
              </span>

              <div>
                <div style={{ ...labelStyle, marginBottom: 4 }}>
                  New role
                </div>

                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--orange-deep)',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {roleDraft}
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <Button
                variant="secondary"
                disabled={roleUpdating}
                onClick={() => setConfirmRoleUpdate(false)}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                disabled={roleUpdating}
                onClick={handleRoleChange}
              >
                {roleUpdating ? 'Updating…' : 'Confirm Update'}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* View Employee and Update Role Modal */}
      {selectedEmployee && (
        <Modal
          title="Employee Details"
          onClose={() => {
            if (!roleUpdating && !confirmRoleUpdate) {
              setSelectedEmployee(null);
              setError('');
            }
          }}
        >
          <div style={{ display: 'grid', gap: 16 }}>
            {[
              ['Employee ID', `${selectedEmployee.id}`],
              ['Full Name', selectedEmployee.name],
              ['Email Address', selectedEmployee.email],
              ['Phone Number', selectedEmployee.phone || '—'],
              ['Date Joined', formatDate(selectedEmployee.date_joined)],
            ].map(([label, value]) => (
              <div key={label}>
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    marginBottom: 5,
                  }}
                >
                  {label}
                </div>

                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                  }}
                >
                  {value}
                </div>
              </div>
            ))}

            {/* Account Status */}
            <div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  marginBottom: 7,
                }}
              >
                Account Status
              </div>

              <Badge
                variant={
                  selectedEmployee.account_status === 'Active'
                    ? 'success'
                    : 'warning'
                }
                size="sm"
              >
                {selectedEmployee.account_status}
              </Badge>
            </div>

            {/* Role Update Section */}
            <div
              style={{
                padding: 16,
                background: 'var(--surface-secondary, #f8fafc)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <label
                htmlFor="update-employee-role"
                style={labelStyle}
              >
                Assigned Role
              </label>

              <select
                id="update-employee-role"
                value={roleDraft}
                disabled={roleUpdating}
                onChange={(event) =>
                  setRoleDraft(event.target.value as EmployeeRole)
                }
                style={inputStyle}
              >
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>

              <p
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  margin: '8px 0 12px',
                }}
              >
                Admin can change an employee's assigned role at any time.
              </p>

              <button
                type="button"
                disabled={
                  roleUpdating ||
                  roleDraft === selectedEmployee.role
                }
                onClick={() => {
                  setError('');
                  setConfirmRoleUpdate(true);
                }}
                style={{
                  ...primaryButtonStyle,
                  width: '100%',
                  opacity:
                    roleUpdating ||
                    roleDraft === selectedEmployee.role
                      ? 0.5
                      : 1,
                  cursor:
                    roleUpdating ||
                    roleDraft === selectedEmployee.role
                      ? 'not-allowed'
                      : 'pointer',
                }}
              >
                {roleUpdating ? 'Updating Role...' : 'Update Role'}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  background: 'var(--error-bg)',
                  color: 'var(--error)',
                  padding: 10,
                  borderRadius: 'var(--radius-md)',
                  fontSize: 12,
                }}
              >
                {error}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginTop: 24,
            }}
          >
            <button
              type="button"
              disabled={roleUpdating || confirmRoleUpdate}
              style={{
                ...secondaryButtonStyle,
                opacity: roleUpdating || confirmRoleUpdate ? 0.5 : 1,
              }}
              onClick={() => {
                setSelectedEmployee(null);
                setError('');
              }}
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default EmployeeManagment;
