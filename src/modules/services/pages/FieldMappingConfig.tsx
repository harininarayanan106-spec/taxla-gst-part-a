import { useState } from 'react';
import { Plus, Edit2 } from 'lucide-react';
import { PageHeader, Button, Badge, TableContainer } from '../../../components/ui';
import { serviceFieldMappings, type FieldMapping } from '../../../data/automationMockData';

export function FieldMappingConfig() {
  const [selectedService, setSelectedService] = useState<'udyam' | 'gst'>('udyam');
  const [mappings, setMappings] = useState<FieldMapping[]>(serviceFieldMappings);
  const [selectedMapping, setSelectedMapping] = useState<FieldMapping | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const filtered = mappings.filter(m => m.serviceCode === selectedService);

  const handleEdit = (mapping: FieldMapping) => {
    setSelectedMapping(mapping);
    setIsDrawerOpen(true);
  };

  const handleSaveDetail = (updated: FieldMapping) => {
    setMappings(prev => prev.map(m => (m.id === updated.id ? updated : m)));
    setIsDrawerOpen(false);
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Services', to: '/services' },
          { label: 'Field Mapping Configuration' },
        ]}
        title="Document Extraction Field Mapping"
        subtitle="Defines service-specific rules for transforming and populating OCR-extracted candidate fields into canonical Requirement Forms."
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="secondary" size="sm" icon={<Plus size={14} />}>
              Add Mapping Rule
            </Button>
            <Button variant="primary" size="sm">
              Save Rule Mappings
            </Button>
          </div>
        }
      />

      {/* Service Selector & Rule Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Target Service Schema:</span>
          <select
            className="select"
            style={{ width: 260, height: 34 }}
            value={selectedService}
            onChange={e => setSelectedService(e.target.value as any)}
          >
            <option value="udyam">MSME / Udyam Registration (Active)</option>
            <option value="gst">GST Registration (Planned)</option>
          </select>
          <Badge variant="success" size="sm">
            {filtered.length} Active Mappings
          </Badge>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          Strict mapping isolation: document fields never cross-populate unrelated statutory schemas.
        </div>
      </div>

      {/* Mappings Table */}
      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Document Category</th>
              <th>Extracted OCR Field</th>
              <th>Target Canonical Field</th>
              <th>Transformation Rule</th>
              <th>Review Policy</th>
              <th>Confidence Threshold</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="clickable" onClick={() => handleEdit(m)}>
                <td>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{m.documentCategory}</span>
                </td>
                <td>
                  <code style={{ fontSize: 12, fontFamily: 'var(--mono)', padding: '2px 6px', background: 'var(--surface-2)', borderRadius: 4 }}>
                    {m.extractedField}
                  </code>
                </td>
                <td>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{m.targetFieldLabel}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>{m.targetFieldKey}</div>
                </td>
                <td>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {m.transformation || 'Direct Copy'}
                  </span>
                </td>
                <td>
                  <Badge variant={m.reviewRequirement === 'always_review' ? 'warning' : 'neutral'} size="sm">
                    {m.reviewRequirement.replace(/_/g, ' ')}
                  </Badge>
                </td>
                <td>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>
                    {Math.round(m.confidenceThreshold * 100)}%
                  </span>
                </td>
                <td>
                  <Badge variant={m.status === 'active' ? 'success' : 'error'} size="sm">
                    {m.status}
                  </Badge>
                </td>
                <td>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Edit2 size={13} />}
                    onClick={e => {
                      e.stopPropagation();
                      handleEdit(m);
                    }}
                  >
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      {/* Edit Mapping Slide-Over Panel */}
      {isDrawerOpen && selectedMapping && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end' }}>
          <div style={{ background: 'var(--white)', width: 500, padding: 24, boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Edit Mapping Rule</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setIsDrawerOpen(false)}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>Document Category</label>
                <input className="input" value={selectedMapping.documentCategory} readOnly />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>Extracted Field (Source)</label>
                <input className="input" value={selectedMapping.extractedField} readOnly style={{ fontFamily: 'var(--mono)' }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>Target Canonical Form Field</label>
                <input className="input" value={selectedMapping.targetFieldLabel} readOnly />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>Transformation & Sanitization</label>
                <input
                  className="input"
                  value={selectedMapping.transformation || ''}
                  onChange={e => setSelectedMapping({ ...selectedMapping, transformation: e.target.value })}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>Review Policy</label>
                <select
                  className="select"
                  value={selectedMapping.reviewRequirement}
                  onChange={e => setSelectedMapping({ ...selectedMapping, reviewRequirement: e.target.value as any })}
                >
                  <option value="always_review">Always Require Employee Confirmation</option>
                  <option value="auto_confirm_high_conf">Auto-Confirm if Confidence &gt; 90%</option>
                  <option value="review_if_conflicting">Review Only on Discrepancy</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <Button variant="secondary" onClick={() => setIsDrawerOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => handleSaveDetail(selectedMapping)}>Save Mapping</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
