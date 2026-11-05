import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { workflowRuns, getApplication, getCustomer } from '../../../data/mockData';

export function HumanCheckpoints() {
  const navigate = useNavigate();
  const checkpoints = workflowRuns.filter(w => w.status === 'waiting_human' || w.checkpoint);

  return (
    <div>
      <PageHeader title="Human Checkpoints" subtitle="Workflows waiting for authorised human action." breadcrumbs={[{ label: 'Automation', to: '/automation' }, { label: 'Checkpoints' }]} />

      <TableContainer>
        <table className="table">
          <thead><tr><th>Checkpoint</th><th>Application</th><th>Customer</th><th>Reason</th><th>Step</th><th>Waiting</th><th></th></tr></thead>
          <tbody>
            {checkpoints.map(c => {
              const app = getApplication(c.appId);
              const cust = getCustomer(app.customerId);
              return (
                <tr key={c.id}>
                  <td><ShieldAlert size={16} style={{ color: 'var(--warning)', display: 'inline', marginRight: 8 }} />{c.checkpoint || 'Action required'}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{app.ref}</td>
                  <td>{cust.name}</td>
                  <td>{c.checkpoint || 'Manual intervention'}</td>
                  <td>{c.step}</td>
                  <td><Badge variant="warning" size="sm">2h 15m</Badge></td>
                  <td><Button variant="primary" size="sm" onClick={() => navigate(`/automation/runs/${c.id}`)}>Open Checkpoint</Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {checkpoints.length === 0 && <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}><p style={{ fontSize: 14 }}>No checkpoints waiting for action.</p></div>}
      </TableContainer>
    </div>
  );
}
