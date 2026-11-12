import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ZoomIn, ZoomOut, Check, Edit2, ArrowLeft,
  CheckCircle2, Download, FileText
} from 'lucide-react';
import { PageHeader, Card, Button, Badge } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { processingQueueDocuments } from '../../../data/automationMockData';
import { ENABLE_PROCESSING_QUEUE } from '../../../config/features';

export function DocumentIntelligenceWorkspace() {
  const { docId } = useParams();
  const navigate = useNavigate();
  const numericDocId = docId ? Number(docId) : NaN;
  const doc = Number.isInteger(numericDocId)
    ? processingQueueDocuments.find(d => d.id === numericDocId)
    : undefined;

  if (!doc) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Documents', to: '/documents' }, { label: 'Intelligence Review' }]}
          title="Document Intelligence Review Workspace"
        />
        <EmptyState
          icon={<FileText size={48} />}
          title="No Document in Extraction Workspace"
          description="There are currently no document OCR extractions to review."
          action={<Button variant="primary" onClick={() => navigate(ENABLE_PROCESSING_QUEUE ? '/documents/queue' : '/documents')}>Back to Documents</Button>}
        />
      </div>
    );
  }

  const [zoom, setZoom] = useState<number>(100);
  const [activePage] = useState<number>(1);
  const [selectedFieldKey, setSelectedFieldKey] = useState<string>('pan_number');
  const [editingFieldKey, setEditingFieldKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [editReason, setEditReason] = useState<string>('');
  const [fieldStates, setFieldStates] = useState<Record<string, { value: string; status: string; corrected?: boolean }>>({
    enterprise_name: { value: doc?.customerName || 'Pending Extraction', status: 'needs_review' },
    pan_number: { value: 'Pending OCR', status: 'needs_review' },
    bank_account_number: { value: 'Pending Extraction', status: 'needs_review' },
    date_of_incorporation: { value: '—', status: 'needs_review' },
  });

  const handleConfirmField = (key: string) => {
    setFieldStates(prev => ({
      ...prev,
      [key]: { ...prev[key], status: 'confirmed' },
    }));
  };

  const handleStartEdit = (key: string, currentVal: string) => {
    setEditingFieldKey(key);
    setEditValue(currentVal);
    setEditReason('Manual verification against physical scan stamp');
  };

  const handleSaveEdit = (key: string) => {
    setFieldStates(prev => ({
      ...prev,
      [key]: { value: editValue, status: 'corrected', corrected: true },
    }));
    setEditingFieldKey(null);
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Documents', to: '/documents' },
          ...(ENABLE_PROCESSING_QUEUE ? [{ label: 'Processing Queue', to: '/documents/queue' }] : []),
          { label: doc.filename },
          { label: 'Intelligence Review' },
        ]}
        title="Document Intelligence Review Workspace"
        subtitle={`Application ${doc.appRef} · Customer ${doc.customerName} · Channel: ${doc.sourceChannel}`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() => navigate(ENABLE_PROCESSING_QUEUE ? '/documents/queue' : '/documents')}
            >
              {ENABLE_PROCESSING_QUEUE ? 'Queue' : 'Documents'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/applications/${doc.appId}/auto-fill-review`)}
            >
              Requirement Auto-Fill Review →
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 size={14} />}
              onClick={() => navigate(`/applications/${doc.appId}`)}
            >
              Open Application Workspace
            </Button>
          </div>
        }
      />

      {/* Split-screen Layout: Left ~60% Document, Right ~40% Extractions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.95fr', gap: 20, minHeight: 'calc(100vh - 210px)' }}>
        {/* Left Panel: Original Document Viewer (~60%) */}
        <Card pad={false} style={{ display: 'flex', flexDirection: 'column', background: 'var(--surface-2)', overflow: 'hidden' }}>
          {/* Viewer Toolbar */}
          <div
            style={{
              padding: '10px 16px',
              background: 'var(--white)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{doc.filename}</div>
              <Badge variant="neutral" size="sm">
                Page {activePage} of {doc.pageCount}
              </Badge>
              {doc.sourceChannel === 'WhatsApp' && (
                <span style={{ fontSize: 11, padding: '2px 6px', background: '#E6F4EE', color: '#218653', borderRadius: 4, fontWeight: 600 }}>
                  WhatsApp Inbound
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setZoom(z => Math.max(z - 15, 60))} title="Zoom Out">
                <ZoomOut size={14} />
              </button>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 36, textAlign: 'center' }}>{zoom}%</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setZoom(z => Math.min(z + 15, 180))} title="Zoom In">
                <ZoomIn size={14} />
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setZoom(100)} title="Fit Width">
                Fit
              </button>
              <button className="btn btn-ghost btn-sm" title="Download Original">
                <Download size={14} />
              </button>
            </div>
          </div>

          {/* Interactive Document Preview Canvas with Visual Bounding Box Highlights */}
          <div style={{ flex: 1, padding: 24, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', overflow: 'auto' }}>
            <div
              style={{
                width: `${460 * (zoom / 100)}px`,
                minHeight: `${600 * (zoom / 100)}px`,
                background: 'var(--white)',
                boxShadow: 'var(--shadow-md)',
                borderRadius: '8px',
                border: '1px solid #D8D0C6',
                padding: '28px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              {/* Document Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #242424', paddingBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>GOVERNMENT OF INDIA</div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--orange-deep)' }}>INCOME TAX DEPARTMENT</div>
                </div>
                <div style={{ width: 40, height: 40, background: '#FDF1E3', border: '1px solid var(--orange-border)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--orange-deep)' }}>
                  PAN
                </div>
              </div>

              {/* Bounding Box 1: Enterprise PAN Number */}
              <div
                onClick={() => setSelectedFieldKey('pan_number')}
                style={{
                  padding: 8,
                  borderRadius: 4,
                  background: selectedFieldKey === 'pan_number' ? 'rgba(247, 126, 13, 0.15)' : 'transparent',
                  border: selectedFieldKey === 'pan_number' ? '2px solid var(--orange)' : '1px dashed transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase' }}>Permanent Account Number:</div>
                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--mono)', letterSpacing: 2, color: '#222' }}>
                  {fieldStates.pan_number?.value || 'Pending OCR'}
                </div>
              </div>

              {/* Bounding Box 2: Enterprise Name */}
              <div
                onClick={() => setSelectedFieldKey('enterprise_name')}
                style={{
                  padding: 8,
                  borderRadius: 4,
                  background: selectedFieldKey === 'enterprise_name' ? 'rgba(247, 126, 13, 0.15)' : 'transparent',
                  border: selectedFieldKey === 'enterprise_name' ? '2px solid var(--orange)' : '1px dashed transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase' }}>Name:</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#222' }}>
                  {fieldStates.enterprise_name?.value || doc.customerName || 'Pending Extraction'}
                </div>
              </div>

              {/* Bounding Box 3: Incorporation Date */}
              <div
                style={{
                  padding: 8,
                  borderRadius: 4,
                  background: 'transparent',
                }}
              >
                <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase' }}>Date of Incorporation:</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#444' }}>
                  {fieldStates.date_of_incorporation?.value || '—'}
                </div>
              </div>

              <div style={{ marginTop: 'auto', borderTop: '1px solid #E0D8D0', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#888' }}>
                <span>Source: {doc.sourceChannel} ({doc.filename})</span>
                <span>Page 1 of 1</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Right Panel: Extraction Results & Review Actions (~40%) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
          {/* Document Intelligence Status Header */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Detected Document Category
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginTop: 2 }}>{doc.detectedCategory}</h3>
              </div>
              <Badge variant="success" size="sm">
                OCR Status: 96% Match
              </Badge>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
              Processed: {doc.receivedDate} · DocIntel Engine v2.4 (Statutory Profile)
            </div>
          </Card>

          {/* Extracted Fields by Logical Category */}
          <Card pad={false}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 600 }}>Extracted Candidate Values</h4>
                <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Click a field to inspect evidence location</p>
              </div>
              <span style={{ fontSize: 12, color: 'var(--orange-deep)', fontWeight: 600 }}>4 Fields Mapped</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {/* Field 1: Enterprise Name */}
              <div
                onClick={() => setSelectedFieldKey('enterprise_name')}
                style={{
                  padding: '14px 18px',
                  borderBottom: '1px solid var(--border)',
                  background: selectedFieldKey === 'enterprise_name' ? 'var(--orange-tint)' : 'var(--white)',
                  borderLeft: selectedFieldKey === 'enterprise_name' ? '3px solid var(--orange)' : '3px solid transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Enterprise Name</span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <Badge variant={fieldStates.enterprise_name.status === 'confirmed' ? 'success' : 'warning'} size="sm">
                      {fieldStates.enterprise_name.status}
                    </Badge>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>98% Conf</span>
                  </div>
                </div>

                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginTop: 4 }}>
                  {fieldStates.enterprise_name.value}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  Source: PAN_Card_Enterprise.pdf · Page 1
                </div>

                <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Check size={12} />}
                    onClick={e => {
                      e.stopPropagation();
                      handleConfirmField('enterprise_name');
                    }}
                  >
                    Confirm Value
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Edit2 size={12} />}
                    onClick={e => {
                      e.stopPropagation();
                      handleStartEdit('enterprise_name', fieldStates.enterprise_name.value);
                    }}
                  >
                    Correct
                  </Button>
                </div>
              </div>

              {/* Field 2: Enterprise PAN */}
              <div
                onClick={() => setSelectedFieldKey('pan_number')}
                style={{
                  padding: '14px 18px',
                  borderBottom: '1px solid var(--border)',
                  background: selectedFieldKey === 'pan_number' ? 'var(--orange-tint)' : 'var(--white)',
                  borderLeft: selectedFieldKey === 'pan_number' ? '3px solid var(--orange)' : '3px solid transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>Enterprise PAN</span>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <Badge variant={fieldStates.pan_number.status === 'confirmed' ? 'success' : 'warning'} size="sm">
                      {fieldStates.pan_number.status}
                    </Badge>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>96% Conf</span>
                  </div>
                </div>

                <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--mono)', color: 'var(--text-primary)', marginTop: 4 }}>
                  {fieldStates.pan_number.value}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  Source: PAN_Card_Enterprise.pdf · Page 1 · Validated regex format
                </div>

                <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Check size={12} />}
                    onClick={e => {
                      e.stopPropagation();
                      handleConfirmField('pan_number');
                    }}
                  >
                    Confirm Value
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Edit2 size={12} />}
                    onClick={e => {
                      e.stopPropagation();
                      handleStartEdit('pan_number', fieldStates.pan_number.value);
                    }}
                  >
                    Correct
                  </Button>
                </div>
              </div>

              {/* Field 3: Bank Account Number (Conflict Demonstration) */}
              <div
                onClick={() => setSelectedFieldKey('bank_account_number')}
                style={{
                  padding: '14px 18px',
                  borderBottom: '1px solid var(--border)',
                  background: selectedFieldKey === 'bank_account_number' ? 'var(--error-bg)' : 'var(--white)',
                  borderLeft: selectedFieldKey === 'bank_account_number' ? '3px solid var(--error)' : '3px solid transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--error)' }}>
                    Bank Account Number (Conflict Detected)
                  </span>
                  <Badge variant="error" size="sm">
                    Discrepancy
                  </Badge>
                </div>

                <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--mono)', color: 'var(--text-primary)', marginTop: 4 }}>
                  {fieldStates.bank_account_number.value}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Candidate from Cheque: <code>50200084719283</code> vs Prior Profile: <code>50200084719288</code>
                </div>

                <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={e => {
                      e.stopPropagation();
                      navigate(`/applications/${doc.appId}/auto-fill-review?conflict=bank_account_number`);
                    }}
                  >
                    Resolve Conflict in Form Review
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Inline Field Editor Modal / Panel if open */}
          {editingFieldKey && (
            <Card style={{ border: '1px solid var(--orange-border)', background: 'var(--orange-tint)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--orange-deep)', marginBottom: 8 }}>
                Correcting Extracted Value ({editingFieldKey})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Corrected Value</label>
                  <input
                    className="input"
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    style={{ width: '100%', fontSize: 13 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Audited Correction Reason</label>
                  <input
                    className="input"
                    value={editReason}
                    onChange={e => setEditReason(e.target.value)}
                    style={{ width: '100%', fontSize: 12 }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                  <Button variant="ghost" size="sm" onClick={() => setEditingFieldKey(null)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => handleSaveEdit(editingFieldKey)}>
                    Save Correction & Retain Candidate in History
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
