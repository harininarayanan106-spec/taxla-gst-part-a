
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Card, PageHeader, Badge, Avatar, TableContainer } from '../../../components/ui';
import { applications, getCustomer, getEmployee } from '../../../data/mockData';

export function ReviewQueue() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const reviewApps = applications.filter(a => a.stage === 'awaiting_review' || a.stage === 'validation_required');
  const filtered = reviewApps.filter(a => {
    const c = getCustomer(a.customerId);
    return q === '' || a.ref.toLowerCase().includes(q.toLowerCase()) || c.name.toLowerCase().includes(q.toLowerCase());
  });

  const overdueCount = filtered.filter(a => a.priority === 'high').length;
  const readyForApprovalCount = filtered.filter(a => a.stage === 'awaiting_review' && a.validationPassed && a.requirementsProgress === 100).length;

  return (
    <div>
      <PageHeader title="Review Queue" subtitle="Applications awaiting employee review and approval." breadcrumbs={[{ label: 'Review Queue' }]} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pending Reviews</div><div style={{ fontSize: 24, fontWeight: 600 }}>{filtered.length}</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Overdue / High Priority</div><div style={{ fontSize: 24, fontWeight: 600, color: overdueCount > 0 ? 'var(--error)' : 'inherit' }}>{overdueCount}</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Ready for Approval</div><div style={{ fontSize: 24, fontWeight: 600, color: readyForApprovalCount > 0 ? 'var(--success)' : 'inherit' }}>{readyForApprovalCount}</div></Card>
      </div>

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
        <input className="input" style={{ paddingLeft: 34, width: 300 }} placeholder="Search review queue…" value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Completeness</th><th>Validation</th><th>Payment</th><th>Submitted</th><th>Reviewer</th><th>Priority</th></tr></thead>
          <tbody>
            {filtered.map(app => {
              const cust = getCustomer(app.customerId);
              const emp = getEmployee(app.assignedTo) ?? {
                initials: 'U',
                name: 'Unassigned',
              };
              return (
                <tr key={app.id} className="clickable" onClick={() => navigate(`/applications/${app.id}`)}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{app.ref}</td>
                  <td>{cust.name}</td>
                  <td>{app.service}</td>
                  <td>{app.requirementsProgress === 100 ? <Badge variant="success" size="sm">Complete</Badge> : <Badge variant="warning" size="sm">{app.requirementsProgress}%</Badge>}</td>
                  <td>{app.validationPassed ? <Badge variant="success" size="sm">Passed</Badge> : <Badge variant="warning" size="sm">Issues</Badge>}</td>
                  <td><Badge variant={app.paymentStatus === 'paid' ? 'success' : 'warning'} size="sm">{app.paymentStatus}</Badge></td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>2h ago</td>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Avatar initials={emp.initials} size={24} /><span style={{ fontSize: 12 }}>{emp.name.split(' ')[0]}</span></div></td>
                  <td>{app.priority === 'high' ? <Badge variant="error" size="sm">High</Badge> : <Badge variant="neutral" size="sm">Medium</Badge>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}><p style={{ fontSize: 14 }}>No applications pending review.</p></div>}
      </TableContainer>
    </div>
  );
}
