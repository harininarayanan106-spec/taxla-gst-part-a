import { useState } from 'react';
import { Plus, Download, FileText } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button, EmptyState } from '../../../components/ui';
import { payments, customers, applications, loadFromStorage } from '../../../data/mockData';

type Quote = {
  ref: string;
  customer: string;
  service: string;
  amount: number;
  date: string;
  expiry: string;
  status: 'sent' | 'accepted' | 'expired';
};

export function BillingPage() {
  const [tab, setTab] = useState<'quotes' | 'invoices'>('invoices');
  const [quotes] = useState<Quote[]>(() => loadFromStorage<Quote[]>('taxla_quotes', []));

  // Map invoices dynamically from payments
  const invoices = payments.map(p => {
    const cust = customers.find(c => c.id === p.customerId);
    const app = applications.find(a => a.id === p.appId);
    return {
      ref: `INV-${p.ref}`,
      customer: cust?.name || 'Customer',
      app: app?.ref || p.appId || '—',
      issue: p.date || 'Recent',
      due: 'Within 7 days',
      amount: p.amount,
      status: p.status,
    };
  });

  return (
    <div>
      <PageHeader
        title="Quotes & Invoices"
        subtitle="Manage quotations and invoices for customers."
        breadcrumbs={[{ label: 'Quotes & Invoices' }]}
        actions={
          <Button variant="primary" icon={<Plus size={16} />}>
            Create {tab === 'quotes' ? 'Quote' : 'Invoice'}
          </Button>
        }
      />

      <div className="tabs" style={{ marginBottom: 16 }}>
        <button className={`tab ${tab === 'invoices' ? 'active' : ''}`} onClick={() => setTab('invoices')}>
          Invoices ({invoices.length})
        </button>
        <button className={`tab ${tab === 'quotes' ? 'active' : ''}`} onClick={() => setTab('quotes')}>
          Quotes ({quotes.length})
        </button>
      </div>

      <TableContainer>
        {tab === 'quotes' ? (
          quotes.length === 0 ? (
            <EmptyState
              icon={<FileText size={48} />}
              title="No Quotes Generated"
              description="Quotations created for prospective clients will appear here."
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Created</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map(q => (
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
          )
        ) : (
          invoices.length === 0 ? (
            <EmptyState
              icon={<FileText size={48} />}
              title="No Invoices Recorded"
              description="Invoices linked to payments and applications will appear here."
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Application</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(inv => (
                  <tr key={inv.ref}>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{inv.ref}</td>
                    <td>{inv.customer}</td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{inv.app}</td>
                    <td style={{ fontSize: 12 }}>{inv.issue}</td>
                    <td style={{ fontSize: 12 }}>{inv.due}</td>
                    <td className="tabular">₹{inv.amount.toLocaleString()}</td>
                    <td><Badge variant={inv.status === 'paid' ? 'success' : 'warning'} size="sm">{inv.status}</Badge></td>
                    <td><Button variant="ghost" size="sm" icon={<Download size={14} />}>PDF</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        )}
      </TableContainer>
    </div>
  );
}
