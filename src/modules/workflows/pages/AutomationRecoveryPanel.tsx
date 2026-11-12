import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import {
  PageHeader,
  Card,
  Button,
  Badge,
  TableContainer,
} from '../../../components/ui';
import {
  automationIncidents,
  type AutomationRecoveryIncident,
} from '../../../data/automationMockData';

export function AutomationRecoveryPanel() {
  const [incidents, setIncidents] =
    useState<AutomationRecoveryIncident[]>(automationIncidents);

  const [activeIncident, setActiveIncident] =
    useState<AutomationRecoveryIncident | null>(null);

  const [recoveryMessage, setRecoveryMessage] =
    useState<string | null>(null);

  const handleRecover = (id: number) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              status: 'recovered',
              retryCount: inc.retryCount + 1,
            }
          : inc
      )
    );

    setActiveIncident((prev) =>
      prev?.id === id
        ? {
            ...prev,
            status: 'recovered',
            retryCount: prev.retryCount + 1,
          }
        : prev
    );

    setRecoveryMessage(
      'Recovery action executed! State reconciled without duplicate creation.'
    );

    setTimeout(() => setRecoveryMessage(null), 3500);
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Automation', to: '/automation' },
          { label: 'Recovery Panel' },
        ]}
        title="Automation Failure Recovery & Re-drive"
        subtitle="Safe, idempotent recovery actions for partial automation dropouts, webhook timeouts, and OCR scan exceptions."
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
          >
            Scan Pipeline Failures
          </Button>
        }
      />

      {recoveryMessage && (
        <div
          style={{
            padding: '10px 16px',
            background: 'var(--success-bg)',
            border: '1px solid var(--success-border)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--success)',
            fontSize: 13,
            fontWeight: 500,
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <CheckCircle2 size={16} />
          {recoveryMessage}
        </div>
      )}

      {/* Incidents Table */}
      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Incident Ref</th>
              <th>Application</th>
              <th>Customer</th>
              <th>Last Successful Stage</th>
              <th>Failed Stage</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {incidents.map((inc) => (
              <tr
                key={inc.id}
                className="clickable"
                onClick={() => setActiveIncident(inc)}
              >
                <td>
                  <code
                    style={{
                      fontSize: 12,
                      fontFamily: 'var(--mono)',
                      fontWeight: 600,
                    }}
                  >
                    {inc.incidentRef}
                  </code>

                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                    }}
                  >
                    {inc.timestamp}
                  </div>
                </td>

                <td>
                  <Link
                    to={`/applications/${inc.appId}`}
                    style={{
                      color: 'var(--orange-deep)',
                      fontWeight: 600,
                      fontFamily: 'var(--mono)',
                    }}
                  >
                    {inc.appRef}
                  </Link>
                </td>

                <td>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>
                    {inc.customerName}
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                    }}
                  >
                    {inc.phone}
                  </div>
                </td>

                <td>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--success)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <CheckCircle2 size={12} />
                    {inc.lastSuccessfulStage}
                  </div>
                </td>

                <td>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--error)',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <AlertOctagon size={12} />
                    {inc.failedStage}
                  </div>
                </td>

                <td>
                  <Badge
                    variant={inc.status === 'recovered' ? 'success' : 'error'}
                    size="sm"
                  >
                    {inc.status.replace('_', ' ')}
                  </Badge>
                </td>

                <td>
                  {inc.status === 'pending_recovery' ? (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<RefreshCw size={12} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRecover(inc.id);
                      }}
                    >
                      Recover Step
                    </Button>
                  ) : (
                    <Badge variant="neutral" size="sm">
                      Reconciled (Retries: {inc.retryCount})
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      {/* Incident Detail Card */}
      {activeIncident && (
        <Card
          style={{
            marginTop: 20,
            borderLeft: '3px solid var(--orange)',
            background: 'var(--surface-1)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 12,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--orange-deep)',
                  textTransform: 'uppercase',
                }}
              >
                Incident Deep-Dive: {activeIncident.incidentRef}
              </span>

              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  marginTop: 2,
                }}
              >
                {activeIncident.failedStage}
              </h3>
            </div>

            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setActiveIncident(null)}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              padding: 12,
              background: 'var(--error-bg)',
              border: '1px solid var(--error-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--error)',
              fontSize: 13,
              marginBottom: 14,
            }}
          >
            <strong>Failure Reason:</strong>{' '}
            {activeIncident.failureReason}
          </div>

          <div
            style={{
              padding: 12,
              background: 'var(--white)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              fontSize: 13,
              marginBottom: 14,
            }}
          >
            <strong>Suggested Idempotent Recovery:</strong>{' '}
            {activeIncident.suggestedAction}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
            }}
          >
            <Button
              variant="secondary"
              onClick={() => setActiveIncident(null)}
            >
              Dismiss
            </Button>

            {activeIncident.status === 'pending_recovery' && (
              <Button
                variant="primary"
                icon={<RefreshCw size={14} />}
                onClick={() => handleRecover(activeIncident.id)}
              >
                Execute Safe Recovery Action
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}