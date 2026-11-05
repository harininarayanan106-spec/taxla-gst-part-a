import { useState } from 'react';
import {
  Check, X, CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import { Button, Badge } from '../../../components/ui';
import { type CanonicalRequirementField } from '../../../data/automationMockData';

export function FieldSourceComparisonDrawer({
  field,
  onClose,
  onResolve,
}: {
  field: CanonicalRequirementField;
  onClose: () => void;
  onResolve: (chosenValue: string, reason: string) => void;
}) {
  const [selectedCandidate, setSelectedCandidate] = useState<string>(
    field.alternatives?.[0]?.value || field.value
  );
  const [manualCorrection, setManualCorrection] = useState<string>('');
  const [isManual, setIsManual] = useState<boolean>(false);
  const [auditReason, setAuditReason] = useState<string>(
    'Cross-verified against physical bank cancelled cheque IFSC and account band'
  );

  const candidates = field.alternatives || [
    {
      source: field.sourceDocument || 'Primary Extracted Document',
      value: field.value,
      confidence: field.confidence || 0.9,
      date: '2026-10-28 14:20',
    },
    {
      source: 'Prior Customer Profile Record',
      value: field.value.slice(0, -2) + '88',
      confidence: 0.95,
      date: '2026-10-20 10:00',
    },
  ];

  const handleApply = () => {
    const finalVal = isManual ? manualCorrection : selectedCandidate;
    onResolve(finalVal, auditReason);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--white)',
          width: '580px',
          maxWidth: '95vw',
          height: '100%',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            background: 'var(--surface-1)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Badge variant="error" size="sm">
                Conflict Detected
              </Badge>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{field.section}</span>
            </div>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginTop: 4 }}>
              Field Source Comparison: {field.label}
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              Multiple documents or customer inputs supplied conflicting values. Select or correct the statutory value.
            </p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>

        {/* Drawer Body */}
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
          {/* Side-by-Side Candidates Comparison */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 10 }}>
              Available Candidate Sources
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {candidates.map((cand, idx) => {
                const isSelected = !isManual && selectedCandidate === cand.value;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setIsManual(false);
                      setSelectedCandidate(cand.value);
                    }}
                    style={{
                      padding: 14,
                      borderRadius: 'var(--radius-md)',
                      border: isSelected ? '2px solid var(--orange)' : '1px solid var(--border)',
                      background: isSelected ? 'var(--orange-tint)' : 'var(--white)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: isSelected ? 'var(--orange-deep)' : 'var(--text-primary)' }}>
                        Source #{idx + 1}: {cand.source}
                      </span>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        {cand.confidence && (
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {Math.round(cand.confidence * 100)}% Conf
                          </span>
                        )}
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{cand.date}</span>
                      </div>
                    </div>

                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        fontFamily: 'var(--mono)',
                        color: 'var(--text-primary)',
                        marginTop: 8,
                        padding: '6px 10px',
                        background: 'var(--surface-2)',
                        borderRadius: 4,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{cand.value}</span>
                      {isSelected && <Check size={16} style={{ color: 'var(--orange-deep)' }} />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Option: Manual Correction Override */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 10 }}>
              <input
                type="radio"
                checked={isManual}
                onChange={() => setIsManual(true)}
                name="decision_mode"
              />
              <span style={{ fontSize: 13, fontWeight: 600 }}>Specify Manual Overridden Value</span>
            </label>

            {isManual && (
              <div style={{ marginLeft: 24, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  className="input"
                  style={{ width: '100%', fontFamily: 'var(--mono)', fontSize: 14 }}
                  placeholder="Enter canonical statutory value…"
                  value={manualCorrection}
                  onChange={e => setManualCorrection(e.target.value)}
                />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  This value will become the canonical requirement value for validation checks.
                </span>
              </div>
            )}
          </div>

          {/* Mandatory Review Reason & Audit Trail */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>
              Statutory Resolution Audit Reason *
            </label>
            <textarea
              className="input"
              rows={3}
              style={{ width: '100%', fontSize: 12, lineHeight: 1.4 }}
              value={auditReason}
              onChange={e => setAuditReason(e.target.value)}
              placeholder="Explain why this source was selected over alternative evidence..."
            />
            <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
              Recorded irrevocably in the Application Activity Timeline.
            </span>
          </div>

          {/* Conflict Resolution Notice */}
          <div style={{ padding: 12, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <ShieldCheck size={16} style={{ color: 'var(--success)', marginTop: 2, flexShrink: 0 }} />
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              <strong>Evidence Retention Guarantee:</strong> Neither candidate source is deleted. Original OCR extractions and customer responses remain preserved in the extraction history.
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border)',
            background: 'var(--surface-1)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
          }}
        >
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" icon={<CheckCircle2 size={15} />} onClick={handleApply}>
            Apply Confirmed Value
          </Button>
        </div>
      </div>
    </div>
  );
}
