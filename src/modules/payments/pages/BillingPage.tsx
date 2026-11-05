import { useState } from 'react';
import { Plus, Download } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';

const sampleQuotes = [
  { ref: 'QUO-2026-0012', customer: 'Lakshmi Reddy', service: 'MSME/Udyam', amount: 2500, date: '2026-10-24', expiry: '2026-11-03', status: 'sent' },
  { ref: 'QUO-2026-0013', customer: 'Vikram Singh', service: 'MSME/Udyam', amount: 2500, date: '2026-10-26', expiry: '2026-11-05', status: 'accepted' },
];
const sampleInvoices = [
  { ref: 'INV-2026-0042', customer: 'Suresh Patel', app: 'TX-2026-0142', issue: '2026-10-25', due: '2026-11-04', amount: 2500, status: 'paid' },
  { ref: 'INV-2026-0045', customer: 'Fatima Sheikh', app: 'TX-2026-0160', issue: '2026-10-23', due: '2026-11-02', amount: 2500, status: 'paid' },
];

export function BillingPage() {
  const [tab, setTab] = useState('quotes');
  return (
    <div>
      <PageHeader title="Quotes & Invoices" subtitle="Manage quotations and invoices for customers." breadcrumbs={[{ label: 'Quotes & Invoices' }]} actions={<Button variant="primary" icon={<Plus size={16} />}>Create {tab === 'quotes' ? 'Quote' : 'Invoice'}</Button>} />

      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={`tab ${tab === 'quotes' ? 'active' : ''}`} onClick={() => setTab('quotes')}>Quotes</button>
        <button className={`tab ${tab === 'invoices' ? 'active' : ''}`} onClick={() => setTab('invoices')}>Invoices</button>
      </div>

      <TableContainer>
        {tab === 'quotes' ? (
          <table className="table">
            <thead><tr><th>Reference</th><th>Customer</th><th>Service</th><th>Amount</th><th>Created</th><th>Expiry</th><th>Status</th></tr></thead>
            <tbody>
              {sampleQuotes.map(q => (
                <tr key={q.ref}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{q.ref}</td>
                  <td>{q.customer}</td>
                  <td>{q.service}</td>
                  <td className="tabular">₹{q.amount.toLocaleString()}</td>
                  <td style={{ fontSize: 12 }}>{q.date}</td>
                  <td style={{ fontSize: 12 }}>{q.expiry}</td>
                  <td><Badge variant={q.status === 'accepted' ? 'success' : 'info'} size="sm">{q.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="table">
            <thead><tr><th>Reference</th><th>Customer</th><th>Application</th><th>Issue Date</th><th>Due Date</th><th>Amount</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {sampleInvoices.map(inv => (
                <tr key={inv.ref}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{inv.ref}</td>
                  <td>{inv.customer}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{inv.app}</td>
                  <td style={{ fontSize: 12 }}>{inv.issue}</td>
                  <td style={{ fontSize: 12 }}>{inv.due}</td>
                  <td className="tabular">₹{inv.amount.toLocaleString()}</td>
                  <td><Badge variant="success" size="sm">{inv.status}</Badge></td>
                  <td><Button variant="ghost" size="sm" icon={<Download size={14} />}>PDF</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TableContainer>
    </div>
  );
}
