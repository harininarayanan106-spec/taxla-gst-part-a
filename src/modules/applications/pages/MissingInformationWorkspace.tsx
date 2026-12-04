import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  CheckCircle2,
  FileText,
  RotateCw,
} from 'lucide-react';
import { PageHeader, Card, Button, Badge } from '@/components';
import { EmptyState } from '@/components/feedback/EmptyState';
import { applicationsApi, type BackendApplication } from '../../../services/api/applications.service';
import { crmApi, type BackendCustomer } from '../../../services/api/crm.service';
import {
  requirementsApi,
  type MissingItem,
  type CompletenessInfo,
} from '../../../services/api/requirements.service';
import {
  RequestInformationDrawer,
  type MissingIssue,
} from '@/components/common/RequestInformationDrawer';

export function MissingInformationWorkspace() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [app, setApp] = useState<BackendApplication | null>(null);
  const [customer, setCustomer] = useState<BackendCustomer | null>(null);
  const [completeness, setCompleteness] = useState<CompletenessInfo | null>(null);
  const [issues, setIssues] = useState<MissingIssue[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const numericApplicationId = applicationId !== undefined ? Number(applicationId) : NaN;

  const loadData = useCallback(async () => {
    if (!numericApplicationId || isNaN(numericApplicationId)) {
      setLoadError('Invalid application ID');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    try {
      const appData = await applicationsApi.getApplicationById(numericApplicationId);
      setApp(appData);

      if (appData.customer_id) {
        try {
          const customers = await crmApi.getCustomers();
          const found = customers.find(c => c.id === appData.customer_id);
          if (found) setCustomer(found);
        } catch (e) {
          console.warn('Customer load failed', e);
        }
      }

      const missData = await requirementsApi.getMissingInformation(numericApplicationId);
      const mappedIssues: MissingIssue[] = missData.missing_items.map((item: MissingItem, idx: number) => ({
        id: idx + 1,
        type: 'field',
        title: item.label,
        reason: item.reason,
        status: 'pending_intake',
        selected: false,
      }));
      setIssues(mappedIssues);

      const compData = await requirementsApi.getCompleteness(numericApplicationId);
      setCompleteness(compData);
    } catch (err: any) {
      console.error('Failed to load missing information workspace:', err);
      setLoadError(err?.message || 'Failed to load application');
    } finally {
      setIsLoading(false);
    }
  }, [numericApplicationId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (isLoading) {
    return (
      <Card style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
        <RotateCw size={28} className="spin" style={{ margin: '0 auto 12px' }} />
        <p style={{ fontSize: 14 }}>Loading missing information requests...</p>
      </Card>
    );
  }

  if (loadError || !app) {
    return (
      <div>
        <PageHeader
          back
          breadcrumbs={[
            { label: 'Applications', to: '/applications' },
            { label: 'Missing Information' },
          ]}
          title="Missing Information & Document Request"
        />

        <EmptyState
          icon={<FileText size={48} />}
          title="Application Not Found"
          description={loadError || "The requested application could not be found."}
          action={
            <Button
              variant="primary"
              onClick={() => navigate('/applications')}
            >
              Back to Applications
            </Button>
          }
        />
      </div>
    );
  }

  const customerName = customer?.display_name || app.customer_name || `Customer #${app.customer_id}`;
  const customerPhone = customer?.phone || app.customer_phone || '';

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
        back
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: app.application_number, to: `/applications/${app.id}` },
          { label: 'Missing Info & Requests' },
        ]}
        title={`Missing Information & Document Request: ${app.application_number}`}
        subtitle={`Select missing fields or conflicting evidence to dispatch targeted WhatsApp requests to ${customerName}.`}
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
            Confirmed Mandatory Fields
          </div>

          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--success)',
              marginTop: 4,
            }}
          >
            {completeness?.completed_mandatory || 0}
          </div>

          <div
            style={{
              fontSize: 11,
              color: 'var(--success)',
              marginTop: 2,
            }}
          >
            {completeness?.percentage || 0}% completed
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

              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/applications/${app.id}/requirements`)}
              >
                Fill in Form →
              </Button>
            </div>
          )}
        </div>

        {issues.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              No outstanding information requests
            </div>
            <p style={{ fontSize: 13, marginTop: 4 }}>
              All statutory requirements have been received and verified for {app.application_number}.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {issues.map((issue) => (
              <div
                key={issue.id}
                onClick={() => toggleSelect(issue.id)}
                style={{
                  padding: '14px 20px',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  cursor: 'pointer',
                  background: issue.selected ? 'var(--orange-tint)' : 'transparent',
                }}
              >
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={issue.selected || false}
                  onChange={() => toggleSelect(issue.id)}
                  onClick={(e) => e.stopPropagation()}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{issue.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{issue.reason}</div>
                </div>
                <Badge variant={issue.type === 'field' ? 'error' : 'warning'} size="sm">
                  {issue.type === 'field' ? 'Mandatory Statutory Field' : issue.type}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {drawerOpen && (
        <RequestInformationDrawer
          appRef={app.application_number}
          customerName={customerName}
          customerPhone={customerPhone}
          issues={issues.filter((i) => i.selected)}
          onClose={() => setDrawerOpen(false)}
          onSuccess={handleDispatched}
        />
      )}
    </div>
  );
}
