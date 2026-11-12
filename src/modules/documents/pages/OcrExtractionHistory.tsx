
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  PageHeader,
  Card,
  Button,
  Badge,
  TableContainer,
  EmptyState,
} from '../../../components/ui';
import { ENABLE_PROCESSING_QUEUE } from '../../../config/features';
import { loadFromStorage } from '../../../data/mockData';

type ExtractionRevision = {
  id: number;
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

export const mockRevisions: ExtractionRevision[] =
  loadFromStorage<ExtractionRevision[]>('taxla_ocr_revisions', []);

export function OcrExtractionHistory() {
  const navigate = useNavigate();

  const [selectedRev, setSelectedRev] =
    useState<ExtractionRevision | null>(mockRevisions[0] || null);

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Documents', to: '/documents' },
          ...(ENABLE_PROCESSING_QUEUE
            ? [{ label: 'Processing Queue', to: '/documents/queue' }]
            : []),
          { label: 'Extraction History' },
        ]}
        title="OCR Extraction Revision History"
        subtitle="Audit trail of document OCR runs, optical improvements, and field extraction diffs without overwriting historical evidence."
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={<ArrowLeft size={14} />}
            onClick={() =>
              navigate(
                ENABLE_PROCESSING_QUEUE
                  ? '/documents/queue'
                  : '/documents'
              )
            }
          >
            {ENABLE_PROCESSING_QUEUE
              ? 'Back to Queue'
              : 'Back to Documents'}
          </Button>
        }
      />

      {mockRevisions.length === 0 ? (
        <EmptyState
          title="No Extraction History Available"
          description="Document OCR and field extraction revisions will appear here once documents are processed."
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 0.8fr',
            gap: 20,
          }}
        >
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
                {mockRevisions.map((rev) => (
                  <tr
                    key={rev.id}
                    className="clickable"
                    onClick={() => setSelectedRev(rev)}
                    style={{
                      background:
                        selectedRev?.id === rev.id
                          ? 'var(--orange-tint)'
                          : undefined,
                    }}
                  >
                    <td>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>
                        {rev.docRef}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--text-muted)',
                        }}
                      >
                        {rev.version}
                      </div>
                    </td>

                    <td>
                      <code
                        style={{
                          fontSize: 12,
                          fontFamily: 'var(--mono)',
                        }}
                      >
                        {rev.appRef}
                      </code>
                    </td>

                    <td
                      style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {rev.date}
                    </td>

                    <td style={{ fontSize: 13, fontWeight: 600 }}>
                      {rev.fieldsExtracted}
                    </td>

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

                    <td
                      style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {rev.actor}
                    </td>

                    <td>
                      <Badge
                        variant={
                          rev.result === 'successful'
                            ? 'success'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {rev.result.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableContainer>

          {/* Selected Revision Inspector */}
          {selectedRev && (
            <Card>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 12,
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                    }}
                  >
                    Revision Details
                  </span>

                  <h3
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      marginTop: 2,
                    }}
                  >
                    {selectedRev.version}
                  </h3>
                </div>

                <Badge variant="neutral">
                  {selectedRev.docRef}
                </Badge>
              </div>

              <div
                style={{
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                  marginBottom: 16,
                }}
              >
                {selectedRev.changedSummary}
              </div>

              <div
                style={{
                  padding: 12,
                  background: 'var(--surface-1)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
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
                    Engine Version:
                  </span>
                  <strong>{selectedRev.actor}</strong>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>
                    Target Application:
                  </span>

                  <Link
                    to="/applications"
                    style={{
                      color: 'var(--orange-deep)',
                      fontWeight: 600,
                    }}
                  >
                    {selectedRev.appRef}
                  </Link>
                </div>
              </div>

              <div
                style={{
                  marginTop: 20,
                  display: 'flex',
                  gap: 8,
                }}
              >
                <Button
                  variant="primary"
                  size="sm"
                  block
                  onClick={() => navigate('/documents')}
                >
                  Open Extraction Workspace →
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
