import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileText, Check, ArrowLeft, ZoomIn, ZoomOut, RotateCw,
  CheckCircle2
} from 'lucide-react';
import { PageHeader, Card, Button, Badge } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { processingQueueDocuments } from '../../../data/automationMockData';
import { ENABLE_PROCESSING_QUEUE } from '../../../config/features';

export function DocumentClassificationReview() {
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
          breadcrumbs={[{ label: 'Documents', to: '/documents' }, { label: 'Classification Review' }]}
          title="Document Classification Review"
        />
        <EmptyState
          icon={<FileText size={48} />}
          title="No Document in Classification Queue"
          description="There are currently no inbound documents waiting for classification."
          action={<Button variant="primary" onClick={() => navigate(ENABLE_PROCESSING_QUEUE ? '/documents/queue' : '/documents')}>Back to Documents</Button>}
        />
      </div>
    );
  }

  const [selectedCategory, setSelectedCategory] = useState<string>(doc.detectedCategory);
  const [zoom, setZoom] = useState<number>(100);
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);

  const supportedCategories = [
    'Identity Proof (Aadhaar)',
    'PAN Card',
    'Bank Proof (Cancelled Cheque)',
    'Bank Proof (Passbook)',
    'Address Proof (Utility Bill)',
    'Partnership Deed / Incorporation',
    'GST Certificate',
    'Other Statutory Document',
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Documents', to: '/documents' },
          ...(ENABLE_PROCESSING_QUEUE ? [{ label: 'Processing Queue', to: '/documents/queue' }] : []),
          { label: doc.filename },
          { label: 'Classification Review' },
        ]}
        title="Document Classification Review"
        subtitle={`Verify detected document type for application ${doc.appRef} (${doc.customerName}).`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() => navigate(ENABLE_PROCESSING_QUEUE ? '/documents/queue' : '/documents')}
            >
              {ENABLE_PROCESSING_QUEUE ? 'Back to Queue' : 'Back to Documents'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 size={14} />}
              onClick={() => setIsConfirmed(true)}
            >
              Accept Classification
            </Button>
          </div>
        }
      />

      {isConfirmed && (
        <div style={{ padding: '10px 16px', background: 'var(--success-bg)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-md)', color: 'var(--success)', fontSize: 13, fontWeight: 500, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={16} /> Classification verified as <strong>{selectedCategory}</strong>. Ready for OCR candidate extraction.
        </div>
      )}

      {/* Split-screen layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 24, minHeight: 600 }}>
        {/* Left Region: Original Uploaded Document Preview */}
        <Card pad={false} style={{ display: 'flex', flexDirection: 'column', background: 'var(--surface-2)', overflow: 'hidden' }}>
          {/* Document Preview Toolbar */}
          <div style={{ padding: '10px 16px', background: 'var(--white)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={16} style={{ color: 'var(--orange-deep)' }} />
              <span style={{ fontSize: 13, fontWeight: 600 }}>{doc.filename}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({doc.fileSize})</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setZoom(z => Math.max(z - 15, 60))} title="Zoom Out">
                <ZoomOut size={14} />
              </button>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 40, textAlign: 'center' }}>{zoom}%</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setZoom(z => Math.min(z + 15, 180))} title="Zoom In">
                <ZoomIn size={14} />
              </button>
              <button className="btn btn-ghost btn-sm" title="Rotate">
                <RotateCw size={14} />
              </button>
            </div>
          </div>

          {/* Simulated Document Canvas */}
          <div style={{ flex: 1, padding: 24, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'auto' }}>
            <div
              style={{
                width: `${380 * (zoom / 100)}px`,
                minHeight: `${480 * (zoom / 100)}px`,
                background: 'var(--white)',
                boxShadow: 'var(--shadow-md)',
                borderRadius: '6px',
                border: '1px solid #D0C8BF',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #333', paddingBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>Government of India</div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--orange-deep)' }}>INCOME TAX DEPARTMENT</div>
                </div>
                <div style={{ width: 36, height: 36, background: '#F0E6D8', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>
                  EMBLEM
                </div>
              </div>

              <div style={{ display: 'flex', gap: 14 }}>
                <div style={{ width: 80, height: 100, background: '#EAE6DF', border: '1px solid #CCC', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#888' }}>
                  Photo / QR
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11 }}>
                  <div>
                    <span style={{ color: '#888', display: 'block', fontSize: 9 }}>Detected Classification:</span>
                    <strong style={{ fontSize: 13, fontFamily: 'var(--mono)', letterSpacing: 0.5 }}>{doc.detectedCategory}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#888', display: 'block', fontSize: 9 }}>Customer / Entity:</span>
                    <strong>{doc.customerName || 'Pending Identification'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#888', display: 'block', fontSize: 9 }}>File Source:</span>
                    <span>{doc.filename} ({doc.sourceChannel})</span>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 'auto', borderTop: '1px solid #EEE', paddingTop: 8, fontSize: 9, color: '#999', textAlign: 'center' }}>
                Simulated High-Resolution Scan · SHA256 Verified
              </div>
            </div>
          </div>
        </Card>

        {/* Right Region: Classification Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Classification Result</h3>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Automated computer vision detection model output</span>

            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ padding: 12, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Detected Category</span>
                  <Badge variant="success" size="sm">
                    {Math.round(doc.confidenceScore * 100)}% Confidence
                  </Badge>
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, marginTop: 4, color: 'var(--text-primary)' }}>
                  {doc.detectedCategory}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Classified by DocVision-Statutory model at {doc.receivedDate}.
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6, display: 'block' }}>
                  Manual Category Override
                </label>
                <select
                  className="select"
                  style={{ width: '100%', height: 36 }}
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                >
                  {supportedCategories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                  Select the statutory category that matches the uploaded evidence.
                </span>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Button
                  variant="primary"
                  block
                  icon={<Check size={16} />}
                  onClick={() => setIsConfirmed(true)}
                >
                  Confirm Document Type
                </Button>
                <Button
                  variant="secondary"
                  block
                  onClick={() => navigate(`/documents/intelligence/${doc.id}`)}
                >
                  Open Extraction Workspace →
                </Button>
                <Button
                  variant="ghost"
                  block
                  style={{ color: 'var(--error)' }}
                >
                  Mark as Unreadable / Request New Scan
                </Button>
              </div>
            </div>
          </Card>

          <Card>
            <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Statutory Compliance Guidelines</h4>
            <ul style={{ fontSize: 12, color: 'var(--text-secondary)', paddingLeft: 18, lineHeight: 1.6, margin: 0 }}>
              <li>Never accept a document simply because it has been classified by AI.</li>
              <li>Enterprise PAN must match the registered constitution (LLP/Pvt Ltd).</li>
              <li>Aadhaar scans must have the first 8 digits masked before public filing.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
