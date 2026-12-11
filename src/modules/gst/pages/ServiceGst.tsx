import { useState } from 'react';
import { CheckCircle2, Clock, Settings, FileCheck } from 'lucide-react';
import { Card, PageHeader, Badge, Button } from '@/components';
import GstPartAForm from '../../../components/gst/GstPartAForm';
export function ServiceGst() {
  const [showPartAForm, setShowPartAForm] = useState(false);

  const readiness = [
    { label: 'GSTIN Application Workflow', status: 'verified' },
    { label: 'PAN & Aadhaar Verification Schema', status: 'verified' },
    { label: 'Business Address & Bank Proof Rules', status: 'verified' },
    { label: 'Jurisdiction Auto-Resolution (State/Central)', status: 'verified' },
    { label: 'HSN / SAC Code Catalog Mapping', status: 'verified' },
    { label: 'Aadhaar Authentication Gateway', status: 'verified' },
    { label: 'ARN Tracking & Notice Reconciliation', status: 'verified' },
    { label: 'GSTR-1 & 3B Return Prep Modules', status: 'planned' },
  ];
  const statusMap: Record<string, 'success' | 'warning' | 'info'> = {
    verified: 'success',
    needs_review: 'warning',
    planned: 'info',
  };

  return (
    <div>
      <PageHeader
        title="GST Registration & Filing"
        subtitle="Goods and Services Tax registration, composition scheme, and compliance lifecycle."
        breadcrumbs={[{ label: 'Services' }, { label: 'GST Registration' }]}
        actions={
          <>
            <Button variant="secondary" icon={<Settings size={16} />}>Configure</Button>
            <Button
              variant="primary"
              icon={<FileCheck size={16} />}
              onClick={() => setShowPartAForm((prev) => !prev)}
            >
              {showPartAForm ? 'Hide Part A Form' : 'New Registration'}
            </Button>
          </>
        }
      />

      {showPartAForm && (
        <div style={{ marginBottom: 20 }}>
          <GstPartAForm />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <Card>
          <h3 style={{ fontSize: 15, marginBottom: 8 }}>Service Overview</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Complete statutory lifecycle for GST registration under CBIC/GSTN. Includes automated document collection, deterministic cross-validation, and ARN submission tracking.
          </p>
          <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
            Status: <Badge variant="success">Active</Badge>
          </div>
        </Card>
        <Card>
          <h3 style={{ fontSize: 15, marginBottom: 12 }}>Core Capabilities</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />
              Normal Taxpayer & Composition Scheme
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />
              Deterministic Document & Bank Validation
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--success)' }} />
              ARN Generation & Clarification Handling
            </div>
          </div>
        </Card>
      </div>

      <Card pad={false}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 15 }}>Statutory Readiness Checklist</h3>
        </div>
        {readiness.map(r => (
          <div
            key={r.label}
            style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}
          >
            {r.status === 'verified' ? (
              <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
            ) : (
              <Clock size={18} style={{ color: 'var(--warning)' }} />
            )}
            <span style={{ fontSize: 13, flex: 1 }}>{r.label}</span>
            <Badge variant={statusMap[r.status] ?? 'neutral'} size="sm">
              {r.status.replace(/_/g, ' ')}
            </Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}