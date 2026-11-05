import { useState } from 'react';
import { Search, Plus, CreditCard } from 'lucide-react';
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

  const totalCollected = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const pendingCount = payments.filter(p => p.status === 'pending' || p.status === 'initiated').length;
  const reconciliationCount = payments.filter(p => p.status === 'reconciliation_required').length;

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle="Finance operations and payment tracking."
        breadcrumbs={[{ label: 'Payments' }]}
        actions={<Button variant="primary" icon={<Plus size={16} />}>Record Payment</Button>}
      />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total Collected</div>
          <div style={{ fontSize: 20, fontWeight: 600, fontFamily: 'var(--mono)' }} className="tabular">
            ₹{totalCollected.toLocaleString()}
          </div>
        </Card>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pending</div>
          <div style={{ fontSize: 20, fontWeight: 600, color: pendingCount > 0 ? 'var(--warning)' : 'inherit' }}>
            {pendingCount}
          </div>
        </Card>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Reconciliation Required</div>
          <div style={{ fontSize: 20, fontWeight: 600, color: reconciliationCount > 0 ? 'var(--error)' : 'inherit' }}>
            {reconciliationCount}
          </div>
        </Card>
      </div>

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
        <input className="input" style={{ paddingLeft: 34, width: 300 }} placeholder="Search payments…" value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer</th>
              <th>Application</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <CreditCard size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    No payments found
                  </div>
                  <div style={{ fontSize: 13 }}>
                    {q ? 'No payments match your search filter.' : 'No customer payment transactions recorded yet.'}
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map(p => {
                const c = getCustomer(p.customerId);
                const app = getApplication(p.appId);
                return (
                  <tr key={p.id} className="clickable" onClick={() => window.location.assign(`#/payments/${p.id}`)}>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{p.ref}</td>
                    <td>{c.name}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{app?.ref || '—'}</td>
                    <td className="tabular" style={{ fontWeight: 500 }}>₹{p.amount.toLocaleString()}</td>
                    <td>{p.method}</td>
                    <td><Badge variant={statusMap[p.status]} size="sm">{p.status.replace(/_/g, ' ')}</Badge></td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{p.date.slice(0, 10)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
