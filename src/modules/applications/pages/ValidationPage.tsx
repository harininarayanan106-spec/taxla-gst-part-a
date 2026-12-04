import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, RefreshCw, FileCheck } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { applicationsApi, type BackendApplication } from '../../../services/api/applications.service';
import { requirementsApi, type ValidationRun } from '../../../services/api/requirements.service';

export function ValidationPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const numericApplicationId = applicationId ? Number(applicationId) : NaN;

  const [app, setApp] = useState<BackendApplication | null>(null);
  const [validationRun, setValidationRun] = useState<ValidationRun | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isValidating, setIsValidating] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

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

      const valData = await requirementsApi.getLatestValidation(numericApplicationId);
      setValidationRun(valData);
    } catch (err: any) {
      console.error('Failed to load validation page:', err);
      setLoadError(err?.message || 'Failed to load validation');
    } finally {
      setIsLoading(false);
    }
  }, [numericApplicationId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRerunValidation = async () => {
    if (!numericApplicationId) return;
    setIsValidating(true);
    try {
      const valData = await requirementsApi.executeValidation(numericApplicationId);
      setValidationRun(valData);
    } catch (err) {
      console.error('Validation execution failed:', err);
    } finally {
      setIsValidating(false);
    }
  };

  if (isLoading) {
    return (
      <Card style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
        <RefreshCw size={28} className="spin" style={{ margin: '0 auto 12px' }} />
        <p style={{ fontSize: 14 }}>Loading statutory validation results...</p>
      </Card>
    );
  }

  if (loadError || !app) {
    return (
      <div>
        <PageHeader
          back
          breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: 'Validation' }]}
          title="Validation Results"
        />
        <EmptyState
          icon={<FileCheck size={48} />}
          title="Application Not Found"
          description={loadError || "The requested statutory application could not be found."}
          action={<Button variant="primary" onClick={() => navigate('/applications')}>Back to Applications</Button>}
        />
      </div>
    );
  }

  const summary = {
    passed: validationRun?.summary?.passed_rules ?? 0,
    warning: validationRun?.summary?.warnings ?? 0,
    failed: validationRun?.summary?.errors ?? 0,
    total: validationRun?.summary?.total_rules_evaluated ?? 0,
  };

  const issues = validationRun?.issues || [];

  return (
    <div>
      <PageHeader
        back
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: app.application_number, to: `/applications/${app.id}` },
          { label: 'Validation' }
        ]}
        title="Validation Results"
        subtitle="Deterministic checks against approved service rules."
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              icon={<RefreshCw size={16} className={isValidating ? 'spin' : ''} />}
              onClick={handleRerunValidation}
              disabled={isValidating}
            >
              {isValidating ? 'Validating...' : 'Re-run Validation'}
            </Button>
            <Button
              variant="primary"
              onClick={() => navigate(`/applications/${app.id}/requirements`)}
            >
              Resolve In Requirements Form
            </Button>
          </div>
        }
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--success)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Passed</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--success)' }}>{summary.passed}</div>
        </Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--warning)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Warnings</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--warning)' }}>{summary.warning}</div>
        </Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--error)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Blocking Errors</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--error)' }}>{summary.failed}</div>
        </Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--neutral-border)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total Evaluated</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--neutral)' }}>{summary.total}</div>
        </Card>
      </div>

      {summary.failed > 0 && (
        <div style={{ padding: 16, background: 'var(--error-bg)', border: '1px solid var(--error-border)', borderRadius: 'var(--radius-lg)', marginBottom: 20, display: 'flex', gap: 12 }}>
          <AlertCircle size={20} style={{ color: 'var(--error)', flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 500, fontSize: 14, color: 'var(--error)' }}>Not ready for review</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Resolve {summary.failed} blocking error(s) before this application can be approved for statutory portal submission.
            </div>
          </div>
        </div>
      )}

      {issues.length === 0 ? (
        <Card style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <CheckCircle2 size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
            No validation issues detected
          </div>
          <p style={{ fontSize: 13 }}>
            Deterministic rule validation checks have not found any discrepancies on application {app.application_number}.
          </p>
        </Card>
      ) : (
        <Card pad={false}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13 }}>
            Statutory Rule Violations ({issues.length})
          </div>
          {issues.map((c, idx) => (
            <div key={idx} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <AlertCircle size={18} style={{ color: c.severity === 'error' ? 'var(--error)' : 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>
                  <span style={{ textTransform: 'capitalize' }}>{c.field_key || 'Statutory Requirement'}:</span> {c.explanation}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                  Issue Code: {c.issue_code} · Severity: {c.severity.toUpperCase()}
                </div>
              </div>
              <Badge variant={c.severity === 'error' ? 'error' : 'warning'} size="sm">
                {c.severity}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(`/applications/${app.id}/requirements`)}
              >
                Resolve
              </Button>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
