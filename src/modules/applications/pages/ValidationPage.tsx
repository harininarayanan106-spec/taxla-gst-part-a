import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, AlertTriangle, RefreshCw, FileCheck } from 'lucide-react';
import { Card, Badge, Button, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { getApplication, getValidationChecks } from '../../../data/mockData';
import { RecordFallback } from '../../../components/feedback/RecordFallback';
import { useDatabaseSync } from '../../../hooks/useDatabaseSync';

export function ValidationPage() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  // Re-render when data loads, so a full page reload doesn't show "not found" too early.
  const { sync, retry } = useDatabaseSync();
  // Application IDs are backend UUIDs; use the route param as-is.
  const app = applicationId ? getApplication(applicationId) : undefined;

  if (!app) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: 'Validation' }]}
          title="Validation Results"
        />
        <RecordFallback
          loaded={sync !== null}
          error={sync?.applicationsError}
          noun="application"
          onRetry={retry}
          notFound={
            <EmptyState
              icon={<FileCheck size={48} />}
              title="Application Not Found"
              description="The requested statutory application could not be found."
              action={<Button variant="primary" onClick={() => navigate('/applications')}>Back to Applications</Button>}
            />
          }
        />
      </div>
    );
  }

  const checks = getValidationChecks(app.id);
  const summary = {
    passed: checks.filter(v => v.result === 'passed').length,
    warning: checks.filter(v => v.result === 'warning').length,
    failed: checks.filter(v => v.result === 'failed').length,
    not_run: checks.filter(v => v.result === 'not_run').length,
  };
  const resultMap: Record<string, 'success' | 'warning' | 'error' | 'neutral'> = {
    passed: 'success', warning: 'warning', failed: 'error', not_run: 'neutral',
  };
  const categories = [...new Set(checks.map(c => c.category))];

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Applications', to: '/applications' }, { label: app.ref, to: `/applications/${app.id}` }, { label: 'Validation' }]}
        title="Validation Results"
        subtitle="Deterministic checks against approved service rules."
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={16} />}>Re-run Validation</Button>
            <Button variant="primary">Resolve Issues</Button>
          </>
        }
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--success)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Passed</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--success)' }}>{summary.passed}</div></Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--warning)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Warnings</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--warning)' }}>{summary.warning}</div></Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--error)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Blocking Errors</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--error)' }}>{summary.failed}</div></Card>
        <Card style={{ flex: 1, borderLeft: '3px solid var(--neutral-border)' }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Not Run</div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--neutral)' }}>{summary.not_run}</div></Card>
      </div>

      {summary.failed > 0 && (
        <div style={{ padding: 16, background: 'var(--error-bg)', border: '1px solid var(--error-border)', borderRadius: 'var(--radius-lg)', marginBottom: 20, display: 'flex', gap: 12 }}>
          <AlertCircle size={20} style={{ color: 'var(--error)' }} />
          <div><div style={{ fontWeight: 500, fontSize: 14, color: 'var(--error)' }}>Not ready for review</div><div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Resolve {summary.failed} blocking error(s) before this application can be submitted for employee review.</div></div>
        </div>
      )}

      {categories.length === 0 ? (
        <Card style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
          <CheckCircle2 size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
            No validation issues detected
          </div>
          <p style={{ fontSize: 13 }}>
            Deterministic rule validation checks have not found any discrepancies on application {app.ref}.
          </p>
        </Card>
      ) : (
        categories.map(cat => (
          <Card pad={false} key={cat} style={{ marginBottom: 16 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13 }}>{cat}</div>
            {checks.filter(c => c.category === cat).map(c => (
              <div key={c.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                {c.result === 'passed' ? <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0 }} /> : c.result === 'failed' ? <AlertCircle size={18} style={{ color: 'var(--error)', flexShrink: 0 }} /> : <AlertTriangle size={18} style={{ color: c.result === 'warning' ? 'var(--warning)' : 'var(--text-muted)', flexShrink: 0 }} />}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.description}</div>
                  {c.relatedField && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Related field: {c.relatedField}</div>}
                </div>
                <Badge variant={resultMap[c.result]} size="sm">{c.result.replace(/_/g, ' ')}</Badge>
                {(c.result === 'failed' || c.result === 'warning') && <Button variant="ghost" size="sm">Resolve Issue</Button>}
              </div>
            ))}
          </Card>
        ))
      )}
    </div>
  );
}
