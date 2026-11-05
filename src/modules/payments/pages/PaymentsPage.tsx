import { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Card, PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { payments, getCustomer, getApplication } from '../../../data/mockData';

const statusMap: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
  pending: 'warning', initiated: 'info', paid: 'success', failed: 'error', refunded: 'neutral', reconciliation_required: 'error',
};

export function PaymentsPage() {
  const [q, setQ] = useState('');
  const filtered = payments.filter(p => {
    const c = getCustomer(p.customerId);
    return q === '' || p.ref.toLowerCase().includes(q.toLowerCase()) || c.name.toLowerCase().includes(q.toLowerCase());
  });

  return (
    <div>
      <PageHeader title="Payments" subtitle="Finance operations and payment tracking." breadcrumbs={[{ label: 'Payments' }]} actions={<Button variant="primary" icon={<Plus size={16} />}>Record Payment</Button>} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total Collected</div><div style={{ fontSize: 20, fontWeight: 600, fontFamily: 'var(--mono)' }} className="tabular">₹7,500</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pending</div><div style={{ fontSize: 20, fontWeight: 600, color: 'var(--warning)' }}>2</div></Card>
        <Card style={{ flex: 1 }}><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Reconciliation Required</div><div style={{ fontSize: 20, fontWeight: 600, color: 'var(--error)' }}>1</div></Card>
      </div>

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
        <input className="input" style={{ paddingLeft: 34, width: 300 }} placeholder="Search payments…" value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Reference</th><th>Customer</th><th>Application</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {filtered.map(p => {
              const c = getCustomer(p.customerId);
              const app = getApplication(p.appId);
              return (
                <tr key={p.id} className="clickable" onClick={() => window.location.assign(`#/payments/${p.id}`)}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{p.ref}</td>
                  <td>{c.name}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{app.ref}</td>
                  <td className="tabular" style={{ fontWeight: 500 }}>₹{p.amount.toLocaleString()}</td>
                  <td>{p.method}</td>
                  <td><Badge variant={statusMap[p.status]} size="sm">{p.status.replace(/_/g, ' ')}</Badge></td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.date.slice(0, 10)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
