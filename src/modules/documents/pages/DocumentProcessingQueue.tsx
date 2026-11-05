import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FileText, Search,
  Upload, ScanLine, Smartphone, Layers, FileCheck
} from 'lucide-react';
import { PageHeader, Card, Button, Badge, TableContainer } from '../../../components/ui';
import { processingQueueDocuments } from '../../../data/automationMockData';
import { getEmployee } from '../../../data/mockData';

export function DocumentProcessingQueue() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [batchViewApp, setBatchViewApp] = useState<string | null>(null);

  const filtered = processingQueueDocuments.filter(doc => {
    const match =
      q === '' ||
      doc.filename.toLowerCase().includes(q.toLowerCase()) ||
      doc.customerName.toLowerCase().includes(q.toLowerCase()) ||
      doc.appRef.toLowerCase().includes(q.toLowerCase()) ||
      doc.detectedCategory.toLowerCase().includes(q.toLowerCase());
    const sf = statusFilter === 'all' || doc.extractionStatus === statusFilter;
    const cf = channelFilter === 'all' || doc.sourceChannel === channelFilter;
    const bf = batchViewApp === null || doc.appRef === batchViewApp;
    return match && sf && cf && bf;
  });

  const summary = {
    received: processingQueueDocuments.length,
    processing: processingQueueDocuments.filter(d => d.processingStage === 'ocr' || d.processingStage === 'extraction').length,
    needsReview: processingQueueDocuments.filter(d => d.extractionStatus === 'needs_review' || d.extractionStatus === 'conflict').length,
    failed: processingQueueDocuments.filter(d => d.extractionStatus === 'failed' || d.reviewStatus === 'rejected').length,
  };

  const firstAppRef = processingQueueDocuments[0]?.appRef;

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Documents', to: '/documents' }, { label: 'Processing Queue' }]}
        title="Document Processing Queue"
        subtitle="Inbound documents from WhatsApp and customer portals awaiting classification, OCR extraction, and employee verification."
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            {firstAppRef && (
              <Button
                variant="secondary"
                size="sm"
                icon={<Layers size={14} />}
                onClick={() => setBatchViewApp(batchViewApp ? null : firstAppRef)}
              >
                {batchViewApp ? 'Show All Applications' : `Batch View: ${firstAppRef}`}
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              icon={<Upload size={14} />}
            >
              Upload Batch
            </Button>
          </div>
        }
      />

      {/* Summary Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        <Card style={{ borderLeft: '3px solid var(--info)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total Received Documents</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
            {summary.received}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
            {processingQueueDocuments.filter(d => d.sourceChannel === 'WhatsApp').length} from WhatsApp, {processingQueueDocuments.filter(d => d.sourceChannel !== 'WhatsApp').length} from portal
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--warning)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Active OCR / Processing</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--warning)', marginTop: 4 }}>
            {summary.processing}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
            Optical character recognition in progress
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--orange)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Needs Employee Review</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--orange)', marginTop: 4 }}>
            {summary.needsReview}
          </div>
          <div style={{ fontSize: 11, color: 'var(--orange-deep)', marginTop: 4 }}>
            Candidate fields awaiting manual confirmation
          </div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--error)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Failed / Unreadable</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--error)', marginTop: 4 }}>
            {summary.failed}
          </div>
          <div style={{ fontSize: 11, color: 'var(--error)', marginTop: 4 }}>
            1 replacement request dispatched
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: 32, width: 280, height: 34 }}
            placeholder="Search filename, customer, ref…"
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>

        <select
          className="select"
          style={{ width: 'auto', height: 34 }}
          value={channelFilter}
          onChange={e => setChannelFilter(e.target.value)}
        >
          <option value="all">All Source Channels</option>
          <option value="WhatsApp">WhatsApp Inbound Only</option>
          <option value="Public Form">Public Form Uploads</option>
          <option value="Employee Upload">Internal Uploads</option>
        </select>

        <select
          className="select"
          style={{ width: 'auto', height: 34 }}
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="all">All Extraction States</option>
          <option value="extracted">Extracted & Pre-filled</option>
          <option value="needs_review">Needs Review</option>
          <option value="conflict">Conflict Detected</option>
          <option value="low_confidence">Low Confidence</option>
          <option value="failed">Failed / Unreadable</option>
        </select>

        {batchViewApp && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              background: 'var(--orange-tint)',
              border: '1px solid var(--orange-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            <span>Filtering Batch: {batchViewApp}</span>
            <button
              onClick={() => setBatchViewApp(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--orange-deep)', fontWeight: 700 }}
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Full Width Document Queue Table */}
      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Filename</th>
              <th>Customer</th>
              <th>Application</th>
              <th>Source Channel</th>
              <th>Detected Document Type</th>
              <th>Received</th>
              <th>Extraction Status</th>
              <th>Review Status</th>
              <th>Assigned Officer</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(doc => {
              const emp = getEmployee(doc.assignedEmployeeId);
              return (
                <tr
                  key={doc.id}
                  className="clickable"
                  onClick={() => navigate(`/documents/intelligence/${doc.id}`)}
                >
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--surface-2)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--orange-deep)',
                          flexShrink: 0,
                        }}
                      >
                        <FileText size={16} />
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{doc.filename}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {doc.fileSize} · {doc.pageCount} page(s)
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Link
                      to={`/customers/${doc.customerId}`}
                      style={{ fontSize: 13, fontWeight: 500, color: 'var(--orange-deep)' }}
                      onClick={e => e.stopPropagation()}
                    >
                      {doc.customerName}
                    </Link>
                  </td>
                  <td>
                    <Link
                      to={`/applications/${doc.appId}`}
                      style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 }}
                      onClick={e => e.stopPropagation()}
                    >
                      {doc.appRef}
                    </Link>
                  </td>
                  <td>
                    {doc.sourceChannel === 'WhatsApp' ? (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '3px 8px',
                          background: '#E6F4EE',
                          color: '#218653',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        <Smartphone size={12} /> WhatsApp
                      </span>
                    ) : (
                      <Badge variant="neutral" size="sm">
                        {doc.sourceChannel}
                      </Badge>
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{doc.detectedCategory}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      Match confidence: {Math.round(doc.confidenceScore * 100)}%
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{doc.receivedDate}</td>
                  <td>
                    <Badge
                      variant={
                        doc.extractionStatus === 'extracted'
                          ? 'success'
                          : doc.extractionStatus === 'needs_review'
                          ? 'warning'
                          : doc.extractionStatus === 'conflict'
                          ? 'error'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {doc.extractionStatus.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td>
                    <Badge
                      variant={
                        doc.reviewStatus === 'confirmed'
                          ? 'success'
                          : doc.reviewStatus === 'rejected'
                          ? 'error'
                          : doc.reviewStatus === 'conflict'
                          ? 'error'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {doc.reviewStatus}
                    </Badge>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{emp ? emp.name : '—'}</td>
                  <td>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<ScanLine size={13} />}
                      onClick={e => {
                        e.stopPropagation();
                        navigate(`/documents/intelligence/${doc.id}`);
                      }}
                    >
                      Review Extraction
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            <FileCheck size={36} style={{ color: 'var(--text-muted)', marginBottom: 8 }} />
            <h4 style={{ fontSize: 15, color: 'var(--text-primary)', marginBottom: 4 }}>No documents match filter criteria</h4>
            <p style={{ fontSize: 13 }}>All incoming documents for this filter have been processed or confirmed.</p>
          </div>
        )}
      </TableContainer>
    </div>
  );
}
