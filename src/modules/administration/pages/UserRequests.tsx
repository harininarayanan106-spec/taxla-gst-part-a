
import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  XCircle,
  ClipboardList,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import {
  Card,
  Button,
  TableContainer,
} from '../../../components/ui';

import { userApprovalService } from '../../../services/api/userApproval.service';
import type { PendingUser } from '../../../services/api/userApproval.service';

type Notification = {
  type: 'success' | 'error';
  message: string;
};

export function UserRequests() {
  const [users, setUsers] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [fetchError, setFetchError] = useState('');

  const fetchPendingUsers = useCallback(async () => {
    try {
      setLoading(true);
      setFetchError('');

      const response = await userApprovalService.getPendingUsers();
      setUsers(response.users ?? []);
    } catch (error) {
      console.error('Failed to fetch pending users:', error);
      setFetchError(
        error instanceof Error
          ? error.message
          : 'Unable to load pending user requests.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPendingUsers();
  }, [fetchPendingUsers]);

  const handleApprove = async (user: PendingUser) => {
    try {
      setProcessingId(user.id);
      setNotification(null);

      await userApprovalService.approveUser(user.id);

      setUsers((previousUsers) =>
        previousUsers.filter((item) => item.id !== user.id),
      );

      setNotification({
        type: 'success',
        message: `${user.name} approved successfully.`,
      });
    } catch (error) {
      console.error('Failed to approve user:', error);

      setNotification({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to approve user. Please try again.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (user: PendingUser) => {
    try {
      setProcessingId(user.id);
      setNotification(null);

      await userApprovalService.rejectUser(user.id);

      setUsers((previousUsers) =>
        previousUsers.filter((item) => item.id !== user.id),
      );

      setNotification({
        type: 'success',
        message: `${user.name} rejected successfully.`,
      });
    } catch (error) {
      console.error('Failed to reject user:', error);

      setNotification({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Failed to reject user. Please try again.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return '—';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '—';

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="user-requests-page">
      <style>{`
        .user-requests-page {
          width: 100%;
          min-width: 0;
          color: var(--text-primary, #172033);
        }

        .user-requests-page .requests-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 22px;
          flex-wrap: wrap;
        }

        .user-requests-page .requests-heading {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .user-requests-page .requests-heading-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: var(--radius-md);
          color: var(--orange-deep);
          background: var(--orange-light);
        }

        .user-requests-page .requests-heading h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: var(--text-primary, #172033);
        }

        .user-requests-page .requests-heading p {
          margin: 4px 0 0;
          font-size: 13px;
          color: var(--text-secondary, #64748b);
        }

        .user-requests-page .requests-summary {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .user-requests-page .summary-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-md);
          color: var(--orange-deep);
          background: var(--orange-light);
        }

        .user-requests-page .summary-label {
          font-size: 12px;
          color: var(--text-secondary, #64748b);
          margin-bottom: 3px;
        }

        .user-requests-page .summary-count {
          font-size: 23px;
          line-height: 1.2;
          font-weight: 700;
          color: var(--text-primary, #172033);
        }

        .user-requests-page .request-notification {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 15px;
          border: 1px solid;
          border-radius: var(--radius-md);
          margin-bottom: 18px;
          font-size: 13px;
          font-weight: 500;
        }

        .user-requests-page .request-notification.success {
          color: var(--success);
          background: var(--success-bg);
          border-color: var(--success-border);
        }

        .user-requests-page .request-notification.error {
          color: var(--error);
          background: var(--error-bg);
          border-color: var(--error-border);
        }

        .user-requests-page .requests-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .user-requests-page .requests-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 760px;
          text-align: left;
        }

        .user-requests-page .requests-table th {
          padding: 14px 16px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary, #64748b);
          background: var(--surface-2, #f8fafc);
          border-bottom: 1px solid var(--border, #e2e8f0);
          white-space: nowrap;
        }

        .user-requests-page .requests-table td {
          padding: 16px;
          font-size: 13px;
          color: var(--text-primary, #172033);
          border-bottom: 1px solid var(--border, #e2e8f0);
          vertical-align: middle;
        }

        .user-requests-page .requests-table tbody tr:last-child td {
          border-bottom: none;
        }

        .user-requests-page .requests-table tbody tr:last-child td {
          border-bottom: none;
        }

        .user-requests-page .requests-table tbody tr:hover {
          background: var(--surface-2, #f8fafc);
        }

        .user-requests-page .user-info {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 170px;
        }

        .user-requests-page .user-avatar {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          border-radius: 50%;
          color: var(--orange-deep);
          background: var(--orange-light);
        }

        .user-requests-page .user-name {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-primary, #172033);
        }

        .user-requests-page .user-subtitle {
          margin-top: 3px;
          font-size: 11px;
          color: var(--text-secondary, #64748b);
        }

        .user-requests-page .contact-info {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--text-secondary, #64748b);
          white-space: nowrap;
        }

        .user-requests-page .request-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
        }

        .user-requests-page .action-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          padding: 0;
          border: 1px solid transparent;
          border-radius: 50%;
          cursor: pointer;
          transition: color 0.16s ease, background 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
        }

        .user-requests-page .action-button:hover:not(:disabled) {
          transform: translateY(-1px);
        }

        .user-requests-page .action-button:focus-visible {
          outline: 2px solid var(--orange);
          outline-offset: 2px;
        }

        .user-requests-page .action-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .user-requests-page .approve-button {
          color: var(--success);
          background: var(--success-bg);
          border-color: var(--success-border);
        }

        .user-requests-page .approve-button:hover:not(:disabled) {
          background: var(--success-border);
          box-shadow: 0 2px 8px rgb(22 101 52 / 14%);
        }

        .user-requests-page .reject-button {
          color: var(--error);
          background: var(--error-bg);
          border-color: var(--error-border);
        }

        .user-requests-page .reject-button:hover:not(:disabled) {
          background: var(--error-border);
          box-shadow: 0 2px 8px rgb(153 27 27 / 12%);
        }

        .user-requests-page .pending-status-badge {
          display: inline-flex;
          align-items: center;
          padding: 5px 10px;
          border-radius: var(--radius-sm);
          background: var(--warning-bg);
          color: var(--warning);
          border: 1px solid var(--warning-border);
          font-size: 11px;
          font-weight: 600;
        }

        .user-requests-page .requests-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 48px 20px;
          text-align: center;
          color: var(--text-secondary, #64748b);
        }

        .user-requests-page .requests-state h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 650;
          color: var(--text-primary, #172033);
        }

        .user-requests-page .requests-state p {
          max-width: 360px;
          margin: 0;
          font-size: 13px;
          line-height: 1.6;
        }

        .user-requests-page .requests-loading-icon {
          animation: user-requests-spin 1s linear infinite;
        }

        @keyframes user-requests-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 640px) {
          .user-requests-page .requests-header {
            align-items: flex-start;
          }

          .user-requests-page .requests-heading h2 {
            font-size: 16px;
          }

          .user-requests-page .requests-header > button {
            width: 100%;
          }

          .user-requests-page .requests-table th,
          .user-requests-page .requests-table td {
            padding: 12px;
          }
        }
      `}</style>

      <div className="requests-header">
        <div className="requests-heading">
          <div className="requests-heading-icon">
            <ClipboardList size={22} />
          </div>

          <div>
            <h2>User Requests</h2>
            <p>Review and manage new user registration requests.</p>
          </div>
        </div>

        <Button
          variant="primary"
          onClick={() => void fetchPendingUsers()}
          disabled={loading || processingId !== null}
        >
          <RefreshCw size={15} />
          Refresh
        </Button>
      </div>

      {notification && (
        <div
          className={`request-notification ${notification.type}`}
          role="status"
        >
          {notification.type === 'success' ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}

          <span>{notification.message}</span>
        </div>
      )}

      <Card>
        <div className="requests-summary">
          <div className="summary-icon">
            <ClipboardList size={20} />
          </div>

          <div>
            <div className="summary-label">Pending Requests</div>
            <div className="summary-count">
              {loading ? '—' : users.length}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="requests-state">
            <Loader2
              size={28}
              className="requests-loading-icon"
            />
            <h3>Loading requests</h3>
            <p>Please wait while we fetch pending user registrations.</p>
          </div>
        ) : fetchError ? (
          <div className="requests-state">
            <AlertCircle size={30} color="#dc2626" />
            <h3>Unable to load requests</h3>
            <p>{fetchError}</p>
            <Button
              variant="primary"
              onClick={() => void fetchPendingUsers()}
            >
              Try Again
            </Button>
          </div>
        ) : users.length === 0 ? (
          <div className="requests-state">
            <CheckCircle2 size={32} color="#16a34a" />
            <h3>No pending requests</h3>
            <p>
              There are no new user registrations waiting for approval.
            </p>
          </div>
        ) : (
          <TableContainer>
            <div className="requests-table-wrapper">
              <table className="requests-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Contact</th>
                    <th>Role</th>
                    <th>Requested On</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => {
                    const processing = processingId === user.id;
                    const actionDisabled = processingId !== null;

                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="user-info">
                            <div className="user-avatar">
                              <UserRound size={18} />
                            </div>

                            <div>
                              <div className="user-name">{user.name}</div>
                              <div className="user-subtitle">
                                User ID: {user.id}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="contact-info">
                            <Mail size={14} />
                            {user.email}
                          </div>

                          {user.phone && (
                            <div
                              className="contact-info"
                              style={{ marginTop: 7 }}
                            >
                              <Phone size={14} />
                              {user.phone}
                            </div>
                          )}
                        </td>

                        <td>{user.role}</td>

                        <td>
                          <div className="contact-info">
                            <CalendarDays size={14} />
                            {formatDate(user.created_at)}
                          </div>
                        </td>

                        <td>
                          <span className="pending-status-badge">
                            Pending
                          </span>
                        </td>

                        <td>
                          <div className="request-actions">
                            <button
                              type="button"
                              className="action-button approve-button"
                              onClick={() => void handleApprove(user)}
                              disabled={actionDisabled}
                              aria-label={`Approve ${user.name}`}
                              title="Approve request"
                            >
                              {processing ? (
                                <Loader2
                                  size={16}
                                  className="requests-loading-icon"
                                />
                              ) : (
                                <CheckCircle2 size={16} />
                              )}
                            </button>

                            <button
                              type="button"
                              className="action-button reject-button"
                              onClick={() => void handleReject(user)}
                              disabled={actionDisabled}
                              aria-label={`Reject ${user.name}`}
                              title="Reject request"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </TableContainer>
        )}
      </Card>
    </div>
  );
}
