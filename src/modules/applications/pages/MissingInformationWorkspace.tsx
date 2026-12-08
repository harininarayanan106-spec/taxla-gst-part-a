
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { PageHeader, Card, Button, Badge } from '@/components';
import { EmptyState } from '@/components/feedback/EmptyState';
import { getApplication, getCustomer } from '@/data/mockData';
import {
  RequestInformationDrawer,
  type MissingIssue,
} from '@/components/common/RequestInformationDrawer';
import { RecordFallback } from '../../../components/feedback/RecordFallback';
import { useDatabaseSync } from '../../../hooks/useDatabaseSync';

export function MissingInformationWorkspace() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [issues, setIssues] = useState<MissingIssue[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Re-render when data loads, so a full page reload doesn't show "not found" too early.
  const { sync, retry } = useDatabaseSync();
  // Application IDs are backend UUIDs; use the route param as-is.
  const app = applicationId ? getApplication(applicationId) : undefined;

  if (!app) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[
            { label: 'Applications', to: '/applications' },
            { label: 'Missing Information' },
          ]}
          title="Missing Information & Document Request"
        />

        <RecordFallback
          loaded={sync !== null}
          error={sync?.applicationsError}
          noun="application"
          onRetry={retry}
          notFound={
            <EmptyState
              icon={<FileText size={48} />}
              title="Application Not Found"
              description="The requested application could not be found."
              action={
                <Button
                  variant="primary"
                  onClick={() => navigate('/applications')}
                >
                  Back to Applications
                </Button>
              }
            />
          }
        />
      </div>
    );
  }

  // Customer ID is a numeric foreign key.
  const customer = getCustomer(app.customerId);

  const toggleSelect = (id: number) => {
    setIssues((previousIssues) =>
      previousIssues.map((issue) =>
        issue.id === id
          ? { ...issue, selected: !issue.selected }
          : issue
      )
    );
  };

  const handleDispatched = () => {
    setDrawerOpen(false);
    setSuccessBanner(
      'WhatsApp request dispatched! Customer will receive personalized interactive request.'
    );

    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const selectedCount = issues.filter((issue) => issue.selected).length;
  const missingFieldsCount = issues.filter(
    (issue) => issue.type === 'field'
  ).length;
  const conflictingCount = issues.filter(
    (issue) => issue.type === 'conflict'
  ).length;
  const missingDocsCount = issues.filter(
    (issue) => issue.type === 'document'
  ).length;

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: app.ref, to: `/applications/${app.id}` },
          { label: 'Missing Info & Requests' },
        ]}
        title={`Missing Information & Document Request: ${app.ref}`}
        subtitle={`Select missing fields or conflicting evidence to dispatch targeted WhatsApp requests to ${customer.name}.`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() => navigate(`/applications/${app.id}`)}
            >
              Back to Application
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={<Send size={14} />}
              disabled={selectedCount === 0}
              onClick={() => setDrawerOpen(true)}
            >
              Request {selectedCount} Selected via WhatsApp
            </Button>
          </div>
        }
      />

      {successBanner && (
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
          {successBanner}
        </div>
      )}

      {/* Summary Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <Card style={{ borderLeft: '3px solid var(--error)' }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Missing Statutory Fields
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--error)',
              marginTop: 4,
            }}
          >
            {missingFieldsCount}
          </div>

          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              marginTop: 2,
            }}
          >
            Required statutory declarations
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--warning)' }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Conflicting Evidence
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--warning)',
              marginTop: 4,
            }}
          >
            {conflictingCount}
          </div>

          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              marginTop: 2,
            }}
          >
            Document discrepancies
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--info)' }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Missing Documents
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--info)',
              marginTop: 4,
            }}
          >
            {missingDocsCount}
          </div>

          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              marginTop: 2,
            }}
          >
            Pending customer upload
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--success)' }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Confirmed Fields
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--success)',
              marginTop: 4,
            }}
          >
            {app.extractedFieldsCount || 0}
          </div>

          <div
            style={{
              fontSize: 11,
              color: 'var(--success)',
              marginTop: 2,
            }}
          >
            Verified & accepted
          </div>
        </Card>
      </div>

      {/* Prioritized Issues List */}
      <Card pad={false}>
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>
              Outstanding Actionable Items
            </h3>

            <p
              style={{
                fontSize: 12,
                color: 'var(--text-secondary)',
                marginTop: 2,
              }}
            >
              Select items to combine into a single, polite WhatsApp message
              request.
            </p>
          </div>

          {issues.length > 0 && (
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setIssues((previousIssues) =>
                    previousIssues.map((issue) => ({
                      ...issue,
                      selected: true,
                    }))
                  )
                }
              >
                Select All
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setIssues((previousIssues) =>
                    previousIssues.map((issue) => ({
                      ...issue,
                      selected: false,
                    }))
                  )
                }
              >
                Deselect All
              </Button>
            </div>
          )}
        </div>

        {issues.length === 0 ? (
          <div
            style={{
              padding: '48px 20px',
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            <CheckCircle2
              size={36}
              style={{
                color: 'var(--success)',
                margin: '0 auto 8px',
              }}
            />

            <div
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: 'var(--text-primary)',
                marginBottom: 4,
              }}
            >
              No missing information or conflicts
            </div>

            <p style={{ fontSize: 13 }}>
              All required statutory items for {app.ref} are satisfied or
              ready for processing.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {issues.map((issue) => (
              <div
                key={issue.id}
                onClick={() => toggleSelect(issue.id)}
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 14,
                  cursor: 'pointer',
                  background: issue.selected
                    ? 'var(--orange-tint)'
                    : 'transparent',
                }}
              >
                <input
                  type="checkbox"
                  checked={issue.selected}
                  onChange={() => toggleSelect(issue.id)}
                  onClick={(event) => event.stopPropagation()}
                  style={{
                    marginTop: 3,
                    accentColor: 'var(--orange)',
                    cursor: 'pointer',
                  }}
                />

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span style={{ fontSize: 14, fontWeight: 600 }}>
                      {issue.title}
                    </span>

                    <Badge
                      variant={
                        issue.type === 'conflict'
                          ? 'error'
                          : issue.type === 'document'
                            ? 'info'
                            : 'warning'
                      }
                      size="sm"
                    >
                      {issue.type.toUpperCase()}
                    </Badge>
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      marginTop: 4,
                    }}
                  >
                    {issue.reason}
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                      marginTop: 2,
                    }}
                  >
                    Status: {issue.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Request Information Drawer */}
      {drawerOpen && (
        <RequestInformationDrawer
          customerName={customer.name}
          customerPhone={customer.phone}
          appRef={app.ref}
          issues={issues.filter((issue) => issue.selected)}
          onClose={() => setDrawerOpen(false)}
          onSuccess={handleDispatched}
        />
      )}
    </div>
  );
}
