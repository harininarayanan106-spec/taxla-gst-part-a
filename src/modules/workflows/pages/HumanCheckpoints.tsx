import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, ArrowRight } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { workflowService, type HumanCheckpointOut } from '../../../services/api/workflow.service';

export function HumanCheckpoints() {
  const navigate = useNavigate();
  const [checkpoints, setCheckpoints] = useState<HumanCheckpointOut[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCheckpoints = async () => {
    try {
      const data = await workflowService.getPendingCheckpoints();
      setCheckpoints(data);
    } catch (err) {
      console.error('Failed to load pending checkpoints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCheckpoints();
    const interval = setInterval(fetchCheckpoints, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <PageHeader
        title="Human Checkpoints"
        subtitle="Active statutory gates awaiting authorised human action (Aadhaar OTP, Captcha validation)."
        breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Checkpoints' }]}
      />

      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Checkpoint Action</th>
              <th>Run ID</th>
              <th>Type</th>
              <th>Instructions</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {checkpoints.map(c => (
              <tr key={c.id}>
                <td>
                  <ShieldAlert size={16} style={{ color: 'var(--warning)', display: 'inline', marginRight: 8 }} />
                  <strong>{c.required_action}</strong>
                </td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>Run #{c.workflow_run_id}</td>
                <td>
                  <Badge variant="warning" size="sm">
                    {c.checkpoint_type.toUpperCase()}
                  </Badge>
                </td>
                <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.instructions}</td>
                <td>
                  <Badge variant="warning" size="sm">
                    {c.status}
                  </Badge>
                </td>
                <td>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<ArrowRight size={14} />}
                    onClick={() => navigate(`/applications/3`)}
                  >
                    Open Workspace
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && checkpoints.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            <ShieldCheck size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
              No checkpoints waiting for action
            </div>
            <p style={{ fontSize: 13 }}>All automated pipelines are running smoothly or completed.</p>
          </div>
        )}
      </TableContainer>
    </div>
  );
}
