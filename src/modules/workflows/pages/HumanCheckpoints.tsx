import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { workflowRuns, getApplication, getCustomer } from '../../../data/mockData';

export function HumanCheckpoints() {
  const navigate = useNavigate();
  const checkpoints = workflowRuns.filter(w => w.status === 'waiting_human' || w.checkpoint);

  return (
    <div>
      <PageHeader title="Human Checkpoints" subtitle="Workflows waiting for authorised human action." breadcrumbs={[{ label: 'Automation', to: '/workflows' }, { label: 'Checkpoints' }]} />

      <TableContainer>
        <table className="table">
          <thead><tr><th>Checkpoint</th><th>Application</th><th>Customer</th><th>Reason</th><th>Step</th><th>Waiting</th><th></th></tr></thead>
          <tbody>
            {checkpoints.map(c => {
              const app = getApplication(c.appId);
              const cust = getCustomer(app?.customerId);
              return (
                <tr key={c.id}>
                  <td><ShieldAlert size={16} style={{ color: 'var(--warning)', display: 'inline', marginRight: 8 }} />{c.checkpoint || 'Action required'}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{app?.ref || '—'}</td>
                  <td>{cust.name}</td>
                  <td>{c.checkpoint || 'Manual intervention'}</td>
                  <td>{c.step}</td>
                  <td><Badge variant="warning" size="sm">Waiting</Badge></td>
                  <td><Button variant="primary" size="sm" onClick={() => navigate(`/workflows/runs/${c.id}`)}>Open Checkpoint</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {checkpoints.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            <ShieldCheck size={36} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
              No checkpoints waiting for action
            </div>
            <p style={{ fontSize: 13 }}>All automated pipelines are running or cleared of manual intervention gates.</p>
          </div>
        )}
      </TableContainer>
    </div>
  );
}
