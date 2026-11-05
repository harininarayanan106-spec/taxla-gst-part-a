import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader, Card, Button, Badge, TableContainer } from '../../../components/ui';
import { ENABLE_PROCESSING_QUEUE } from '../../../config/features';

type ExtractionRevision = {
  id: string;
  docRef: string;
  appRef: string;
  version: string;
  date: string;
  result: 'successful' | 'partial_review_required' | 'failed';
  fieldsExtracted: number;
  fieldsReviewNeeded: number;
  actor: string;
  changedSummary: string;
};

export const mockRevisions: ExtractionRevision[] = [
  {
    id: 'rev-3',
    docRef: 'HDFC_Bank_Cancelled_Cheque.pdf',
    appRef: 'TX-2026-0155',
    version: 'Revision v2 (Reprocessed)',
    date: '2026-10-28 14:28',
    result: 'partial_review_required',
    fieldsExtracted: 4,
    fieldsReviewNeeded: 1,
    actor: 'DocIntel v2.4 (High Contrast Pass)',
    changedSummary: 'IFSC confirmed: HDFC0001208. Bank account digit ambiguity 83 vs 88 flagged for employee decision.',
  },
  {
    id: 'rev-2',
    docRef: 'HDFC_Bank_Cancelled_Cheque.pdf',
    appRef: 'TX-2026-0155',
    version: 'Revision v1 (Initial Pass)',
    date: '2026-10-28 14:22',
    result: 'partial_review_required',
    fieldsExtracted: 3,
    fieldsReviewNeeded: 2,
    actor: 'DocIntel v2.4 (Standard Pass)',
    changedSummary: 'Initial extraction of Bank Name, IFSC, Account number.',
  },
  {
    id: 'rev-1',
    docRef: 'MehtaTech_Aadhaar_Card.pdf',
    appRef: 'TX-2026-0155',
    version: 'Revision v1',
    date: '2026-10-28 14:15',
    result: 'successful',
    fieldsExtracted: 5,
    fieldsReviewNeeded: 0,
    actor: 'DocIntel v2.4',
    changedSummary: 'All 5 fields extracted with 98% confidence: Full Name, Masked Aadhaar, Gender, DOB, Address.',
  },
];

export function OcrExtractionHistory() {
  const navigate = useNavigate();
  const [selectedRev, setSelectedRev] = useState<ExtractionRevision>(mockRevisions[0]);

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Documents', to: '/documents' },
          ...(ENABLE_PROCESSING_QUEUE ? [{ label: 'Processing Queue', to: '/documents/queue' }] : []),
          { label: 'Extraction History' },
        ]}
        title="OCR Extraction Revision History"
        subtitle="Audit trail of document OCR runs, optical improvements, and field extraction diffs without overwriting historical evidence."
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowLeft size={14} />}
            onClick={() => navigate(ENABLE_PROCESSING_QUEUE ? '/documents/queue' : '/documents')}
          >
            {ENABLE_PROCESSING_QUEUE ? 'Back to Queue' : 'Back to Documents'}
          </Button>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 20 }}>
        <TableContainer>
          <table className="table">
            <thead>
              <tr>
                <th>Document & Version</th>
                <th>Application</th>
                <th>Timestamp</th>
                <th>Extracted</th>
                <th>Review Needed</th>
                <th>Actor / Engine</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {mockRevisions.map(rev => (
                <tr
                  key={rev.id}
                  className="clickable"
                  onClick={() => setSelectedRev(rev)}
                  style={{ background: selectedRev.id === rev.id ? 'var(--orange-tint)' : undefined }}
                >
                  <td>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{rev.docRef}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{rev.version}</div>
                  </td>
                  <td>
                    <code style={{ fontSize: 12, fontFamily: 'var(--mono)' }}>{rev.appRef}</code>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{rev.date}</td>
                  <td style={{ fontSize: 13, fontWeight: 600 }}>{rev.fieldsExtracted}</td>
                  <td>
                    {rev.fieldsReviewNeeded > 0 ? (
                      <Badge variant="warning" size="sm">
                        {rev.fieldsReviewNeeded} fields
                      </Badge>
                    ) : (
                      <Badge variant="success" size="sm">
                        0
                      </Badge>
                    )}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{rev.actor}</td>
                  <td>
                    <Badge variant={rev.result === 'successful' ? 'success' : 'warning'} size="sm">
                      {rev.result.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>

        {/* Selected Revision Inspector */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Revision Details
              </span>
              <h3 style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{selectedRev.version}</h3>
            </div>
            <Badge variant="neutral">{selectedRev.docRef}</Badge>
          </div>

          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 16 }}>
            {selectedRev.changedSummary}
          </div>

          <div style={{ padding: 12, background: 'var(--surface-1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Engine Version:</span>
              <strong>{selectedRev.actor}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Preserved Evidence Hash:</span>
              <code style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>sha256:4f8a...e901</code>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Target Application:</span>
              <Link to={`/applications/a3`} style={{ color: 'var(--orange-deep)', fontWeight: 600 }}>
                {selectedRev.appRef}
              </Link>
            </div>
          </div>

          <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
            <Button
              variant="primary"
              size="sm"
              block
              onClick={() => navigate(`/documents/intelligence/qd-3`)}
            >
              Open Split-Screen Workspace →
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
