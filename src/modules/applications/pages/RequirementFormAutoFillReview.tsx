
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  AlertCircle,
  ArrowLeft,
  Eye,
  GitCompare,
  CheckCircle2,
  Save,
  Play,
  Smartphone,
  Check,
  FileText,
} from 'lucide-react';
import {
  PageHeader,
  Card,
  Button,
  Badge,
  ProgressBar,
} from '@/components';
import { EmptyState } from '@/components/feedback/EmptyState';
import {
  canonicalFieldsAppA3,
  type CanonicalRequirementField,
} from '@/data/automationMockData';
import {
  getApplication,
  getCustomer,
  getEmployee,
} from '@/data/mockData';
import { FieldSourceComparisonDrawer } from './FieldSourceComparisonDrawer';
import { RecordFallback } from '../../../components/feedback/RecordFallback';
import { useDatabaseSync } from '../../../hooks/useDatabaseSync';

export function RequirementFormAutoFillReview() {
  const { applicationId } = useParams();
  const navigate = useNavigate();

  const [fields, setFields] =
    useState<CanonicalRequirementField[]>(canonicalFieldsAppA3);
  const [activeConflictField, setActiveConflictField] =
    useState<CanonicalRequirementField | null>(null);
  const [saveBanner, setSaveBanner] = useState<boolean>(false);
  const [filterMode, setFilterMode] =
    useState<'all' | 'needs_review' | 'conflict' | 'missing'>('all');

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
            { label: 'Auto-Fill Review' },
          ]}
          title="Auto-Fill Review"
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

  // These IDs are numeric database IDs / foreign keys.
  const customer = getCustomer(app.customerId);
  const emp = getEmployee(app.assignedTo);

  const sections = Array.from(new Set(fields.map((field) => field.section)));

  // Computed metrics
  const totalFields = fields.length;
  const populatedFields = fields.filter(
    (field) => field.value && field.value.trim() !== ''
  ).length;
  const reviewNeededFields = fields.filter(
    (field) => field.status === 'needs_review'
  ).length;
  const conflictFields = fields.filter(
    (field) => field.status === 'conflict'
  ).length;
  const missingFields = fields.filter(
    (field) => field.status === 'missing' || !field.value
  ).length;
  const confirmedFields = fields.filter(
    (field) => field.status === 'confirmed'
  ).length;

  const confirmedPercentage =
    totalFields > 0
      ? Math.round((confirmedFields / totalFields) * 100)
      : 0;

  const populatedPercentage =
    totalFields > 0
      ? Math.round((populatedFields / totalFields) * 100)
      : 0;

  const handleConfirmField = (fieldId: number) => {
    setFields((previousFields) =>
      previousFields.map((field) =>
        field.id === fieldId
          ? {
              ...field,
              status: 'confirmed' as const,
              sourceType: 'confirmed' as const,
            }
          : field
      )
    );
  };

  const handleResolveConflict = (
    fieldId: number,
    chosenValue: string,
    reason: string
  ) => {
    setFields((previousFields) =>
      previousFields.map((field) =>
        field.id === fieldId
          ? {
              ...field,
              value: chosenValue,
              status: 'confirmed' as const,
              sourceType: 'confirmed' as const,
              history: [
                ...(field.history || []),
                {
                  timestamp: new Date()
                    .toISOString()
                    .replace('T', ' ')
                    .slice(0, 16),
                  actor: emp?.name ?? 'Assigned Officer',
                  action: 'Conflict Resolved',
                  previousValue: field.value,
                  newValue: chosenValue,
                  reason,
                },
              ],
            }
          : field
      )
    );

    setActiveConflictField(null);
  };

  const filteredFields = fields.filter((field) => {
    if (filterMode === 'needs_review') {
      return field.status === 'needs_review';
    }

    if (filterMode === 'conflict') {
      return field.status === 'conflict';
    }

    if (filterMode === 'missing') {
      return field.status === 'missing';
    }

    return true;
  });

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: app.ref, to: `/applications/${app.id}` },
          { label: 'Requirement Form Auto-Fill Review' },
        ]}
        title="Requirement Form Auto-Fill Review"
        subtitle={`Canonical statutory form for ${app.service} · Customer: ${customer.name} (${customer.business})`}
        actions={
          <div
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() => navigate(`/applications/${app.id}`)}
            >
              Back to Overview
            </Button>

            <Button
              variant="secondary"
              size="sm"
              icon={<Save size={14} />}
              onClick={() => {
                setSaveBanner(true);
                setTimeout(() => setSaveBanner(false), 3000);
              }}
            >
              Save Draft
            </Button>

            <Button
              variant="primary"
              size="sm"
              icon={<Play size={14} />}
              onClick={() =>
                navigate(`/applications/${app.id}?tab=validation`)
              }
            >
              Run Deterministic Validation →
            </Button>
          </div>
        }
      />

      {saveBanner && (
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
          Changes saved. Extracted candidate history preserved.
        </div>
      )}

      {/* Top Summary Metrics Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <Card style={{ borderLeft: '3px solid var(--neutral-border)' }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Total Required Fields
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginTop: 4,
            }}
          >
            {totalFields}
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              marginTop: 2,
            }}
          >
            MSME Statutory Schema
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
            Fields Populated
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--info)',
              marginTop: 4,
            }}
          >
            {populatedFields}{' '}
            <span
              style={{
                fontSize: 12,
                fontWeight: 400,
                color: 'var(--text-muted)',
              }}
            >
              / {totalFields}
            </span>
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--info)',
              marginTop: 2,
            }}
          >
            {populatedPercentage}% pre-filled from docs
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
            Awaiting Review
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--warning)',
              marginTop: 4,
            }}
          >
            {reviewNeededFields}
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              marginTop: 2,
            }}
          >
            Needs officer inspection
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--error)' }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Conflicting Fields
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--error)',
              marginTop: 4,
            }}
          >
            {conflictFields}
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--error)',
              marginTop: 2,
            }}
          >
            Multi-document discrepancies
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--neutral)' }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
            }}
          >
            Missing Fields
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--neutral)',
              marginTop: 4,
            }}
          >
            {missingFields}
          </div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              marginTop: 2,
            }}
          >
            Awaiting customer input
          </div>
        </Card>
      </div>

      {/* Main Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 340px',
          gap: 24,
        }}
      >
        {/* Left: Canonical Form */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {/* Filter Chips Bar */}
          <div
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'center',
              background: 'var(--white)',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-secondary)',
              }}
            >
              Filter Fields:
            </span>

            <button
              className={`btn btn-sm ${
                filterMode === 'all' ? 'btn-primary' : 'btn-ghost'
              }`}
              onClick={() => setFilterMode('all')}
            >
              All Fields ({totalFields})
            </button>

            <button
              className={`btn btn-sm ${
                filterMode === 'conflict' ? 'btn-danger' : 'btn-ghost'
              }`}
              onClick={() => setFilterMode('conflict')}
            >
              Conflicts ({conflictFields})
            </button>

            <button
              className={`btn btn-sm ${
                filterMode === 'needs_review'
                  ? 'btn-secondary'
                  : 'btn-ghost'
              }`}
              onClick={() => setFilterMode('needs_review')}
            >
              Needs Review ({reviewNeededFields})
            </button>

            <button
              className={`btn btn-sm ${
                filterMode === 'missing'
                  ? 'btn-secondary'
                  : 'btn-ghost'
              }`}
              onClick={() => setFilterMode('missing')}
            >
              Missing ({missingFields})
            </button>
          </div>

          {sections.length === 0 && (
            <Card
              style={{
                padding: '48px 20px',
                textAlign: 'center',
                color: 'var(--text-muted)',
              }}
            >
              <FileText
                size={36}
                style={{
                  margin: '0 auto 8px',
                  color: 'var(--text-muted)',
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
                No Auto-Fill Fields Extracted Yet
              </div>

              <p style={{ fontSize: 13 }}>
                Fields will appear here automatically when customer documents
                are processed via WhatsApp or uploaded.
              </p>
            </Card>
          )}

          {sections.map((sectionTitle) => {
            const sectionFields = filteredFields.filter(
              (field) => field.section === sectionTitle
            );

            if (sectionFields.length === 0) {
              return null;
            }

            return (
              <Card pad={false} key={sectionTitle}>
                <div
                  style={{
                    padding: '14px 18px',
                    borderBottom: '1px solid var(--border)',
                    background: 'var(--surface-1)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <h3
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                    }}
                  >
                    {sectionTitle}
                  </h3>

                  <span
                    style={{
                      fontSize: 12,
                      color: 'var(--text-muted)',
                    }}
                  >
                    {
                      sectionFields.filter(
                        (field) => field.status === 'confirmed'
                      ).length
                    }{' '}
                    / {sectionFields.length} Confirmed
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  {sectionFields.map((field) => (
                    <div
                      key={field.id}
                      style={{
                        padding: '14px 18px',
                        borderBottom: '1px solid var(--border)',
                        background:
                          field.status === 'conflict'
                            ? 'var(--error-bg)'
                            : field.status === 'missing'
                              ? 'var(--surface-1)'
                              : 'var(--white)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 16,
                      }}
                    >
                      {/* Status Indicator Icon */}
                      <div style={{ marginTop: 2 }}>
                        {field.status === 'confirmed' ? (
                          <CheckCircle2
                            size={18}
                            style={{ color: 'var(--success)' }}
                          />
                        ) : field.status === 'conflict' ? (
                          <AlertCircle
                            size={18}
                            style={{ color: 'var(--error)' }}
                          />
                        ) : field.status === 'needs_review' ? (
                          <AlertTriangle
                            size={18}
                            style={{ color: 'var(--warning)' }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              border: '2px solid var(--border-strong)',
                            }}
                          />
                        )}
                      </div>

                      {/* Field Details */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            flexWrap: 'wrap',
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                            }}
                          >
                            {field.label}
                          </span>

                          {field.required && (
                            <span
                              style={{
                                color: 'var(--error)',
                                fontSize: 12,
                              }}
                            >
                              *
                            </span>
                          )}

                          {/* Source Label Badge */}
                          {field.sourceType === 'extracted' && (
                            <span
                              style={{
                                fontSize: 10,
                                padding: '1px 6px',
                                background: '#F2E8FA',
                                color: '#6B46C1',
                                borderRadius: 4,
                                fontWeight: 600,
                              }}
                            >
                              Extracted: {field.sourceDocument}
                            </span>
                          )}

                          {field.sourceType === 'customer' && (
                            <span
                              style={{
                                fontSize: 10,
                                padding: '1px 6px',
                                background: 'var(--info-bg)',
                                color: 'var(--info)',
                                borderRadius: 4,
                                fontWeight: 600,
                              }}
                            >
                              Customer Provided
                            </span>
                          )}

                          {field.sourceType === 'conflict' && (
                            <span
                              style={{
                                fontSize: 10,
                                padding: '1px 6px',
                                background: 'var(--error-bg)',
                                color: 'var(--error)',
                                borderRadius: 4,
                                fontWeight: 600,
                              }}
                            >
                              Discrepancy Detected
                            </span>
                          )}

                          {field.sourceType === 'missing' && (
                            <span
                              style={{
                                fontSize: 10,
                                padding: '1px 6px',
                                background: 'var(--neutral-bg)',
                                color: 'var(--neutral)',
                                borderRadius: 4,
                                fontWeight: 600,
                              }}
                            >
                              Missing Evidence
                            </span>
                          )}
                        </div>

                        {/* Current / Proposed Value */}
                        <div style={{ marginTop: 6 }}>
                          {field.value ? (
                            <div
                              style={{
                                fontSize: 14,
                                fontWeight: 500,
                                fontFamily:
                                  field.fieldKey.includes('number') ||
                                  field.fieldKey.includes('pan')
                                    ? 'var(--mono)'
                                    : 'inherit',
                                color: 'var(--text-primary)',
                              }}
                            >
                              {field.value}
                            </div>
                          ) : (
                            <div
                              style={{
                                fontSize: 13,
                                color: 'var(--text-muted)',
                                fontStyle: 'italic',
                              }}
                            >
                              Value not provided yet. Customer request
                              required.
                            </div>
                          )}
                        </div>

                        {/* Original Candidate Note */}
                        {field.originalExtractedValue &&
                          field.originalExtractedValue !== field.value && (
                            <div
                              style={{
                                fontSize: 11,
                                color: 'var(--text-muted)',
                                marginTop: 2,
                              }}
                            >
                              Original OCR candidate:{' '}
                              <code>{field.originalExtractedValue}</code>{' '}
                              (Retained in audit history)
                            </div>
                          )}
                      </div>

                      {/* Action Controls */}
                      <div
                        style={{
                          display: 'flex',
                          gap: 6,
                          alignItems: 'center',
                        }}
                      >
                        {field.sourceDocument && (
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Eye size={12} />}
                            onClick={() =>
                              navigate('/documents/intelligence/qd-2')
                            }
                            title="Inspect in Document Viewer"
                          >
                            Inspect
                          </Button>
                        )}

                        {field.status === 'conflict' && (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={<GitCompare size={12} />}
                            onClick={() =>
                              setActiveConflictField(field)
                            }
                          >
                            Compare Sources
                          </Button>
                        )}

                        {field.status === 'needs_review' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<Check size={12} />}
                            onClick={() => handleConfirmField(field.id)}
                          >
                            Confirm Value
                          </Button>
                        )}

                        {field.status === 'missing' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              navigate(
                                `/applications/${app.id}/missing-info`
                              )
                            }
                          >
                            Request via WhatsApp
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Right: Application Verification Sidebar */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* Statutory Verification Status */}
          <Card>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                marginBottom: 4,
              }}
            >
              Application Readiness
            </div>

            <h4
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: 'var(--text-primary)',
              }}
            >
              {conflictFields > 0
                ? 'Blockers Detected'
                : missingFields > 0
                  ? 'Pending Customer Info'
                  : 'Ready for Validation'}
            </h4>

            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  marginBottom: 4,
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>
                  Requirement Fields Confirmed
                </span>
                <strong>{confirmedPercentage}%</strong>
              </div>

              <ProgressBar value={confirmedPercentage} />
            </div>

            <div
              style={{
                marginTop: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>
                  Collection Method:
                </span>
                <Badge variant="orange" size="sm">
                  Document-First (WhatsApp)
                </Badge>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>
                  Assigned Officer:
                </span>
                <strong>{emp?.name ?? 'Not Assigned'}</strong>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>
                  Unresolved Conflicts:
                </span>
                <strong
                  style={{
                    color:
                      conflictFields > 0 ? 'var(--error)' : 'inherit',
                  }}
                >
                  {conflictFields}
                </strong>
              </div>
            </div>

            <div
              style={{
                marginTop: 16,
                borderTop: '1px solid var(--border)',
                paddingTop: 14,
              }}
            >
              <Button
                variant="primary"
                block
                disabled={conflictFields > 0}
                onClick={() =>
                  navigate(`/applications/${app.id}?tab=validation`)
                }
              >
                {conflictFields > 0
                  ? 'Resolve 1 Conflict to Run Validation'
                  : 'Run Deterministic Validation'}
              </Button>
            </div>
          </Card>

          {/* Quick Context / Missing Info Trigger */}
          <Card>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 8,
              }}
            >
              <Smartphone
                size={16}
                style={{ color: 'var(--orange-deep)' }}
              />
              <h4 style={{ fontSize: 13, fontWeight: 600 }}>
                WhatsApp Customer Link
              </h4>
            </div>

            <p
              style={{
                fontSize: 12,
                color: 'var(--text-secondary)',
                lineHeight: 1.4,
              }}
            >
              Customer supplied 4 documents via WhatsApp. Need to request
              missing turnover or plant investment?
            </p>

            <Button
              variant="secondary"
              size="sm"
              block
              style={{ marginTop: 10 }}
              onClick={() =>
                navigate(`/applications/${app.id}/missing-info`)
              }
            >
              Open Missing Info Workspace →
            </Button>
          </Card>
        </div>
      </div>

      {/* Field Source Comparison Drawer */}
      {activeConflictField && (
        <FieldSourceComparisonDrawer
          field={activeConflictField}
          onClose={() => setActiveConflictField(null)}
          onResolve={(chosenValue, reason) =>
            handleResolveConflict(
              activeConflictField.id,
              chosenValue,
              reason
            )
          }
        />
      )}
    </div>
  );
}
