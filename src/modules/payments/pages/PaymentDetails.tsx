import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle, CreditCard } from 'lucide-react';
import { Card, Button, PageHeader } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { getPayment, getCustomer, getApplication } from '../../../data/mockData';

export function PaymentDetails() {
  const { paymentId } = useParams();
  const navigate = useNavigate();
  const numericPaymentId = paymentId ? Number(paymentId) : NaN;
  const p = Number.isInteger(numericPaymentId)
    ? getPayment(numericPaymentId)
    : undefined;

  if (!p) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Payments', to: '/payments' }, { label: 'Payment Details' }]}
          title="Payment Details"
        />
        <EmptyState
          icon={<CreditCard size={48} />}
          title="Payment Not Found"
          description="The requested payment record does not exist or has been removed."
          action={<Button variant="primary" onClick={() => navigate('/payments')}>Back to Payments</Button>}
        />
      </div>
    );
  }

  const c = getCustomer(p.customerId);
  const app = getApplication(p.appId);

  return (
    <div>
      <PageHeader breadcrumbs={[{ label: 'Payments', to: '/payments' }, { label: p.ref }]} title={p.ref} subtitle={`${c.name} · ₹${p.amount.toLocaleString()} ${p.currency}`} actions={<Button variant="secondary" icon={<ArrowLeft size={16} />}>Back</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        <Card pad={false}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><h3 style={{ fontSize: 15 }}>Payment Timeline</h3></div>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
              <div><div style={{ fontSize: 13, fontWeight: 500 }}>Payment {p.status}</div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.date} · {p.method}</div></div>
            </div>
          </div>
          {p.providerRef && (
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Provider Reference</div>
              <div style={{ fontSize: 13, fontFamily: 'var(--mono)' }}>{p.providerRef}</div>
            </div>
          )}
          {p.status === 'reconciliation_required' && (
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--error-bg)' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <AlertCircle size={18} style={{ color: 'var(--error)' }} />
                <div><div style={{ fontSize: 13, fontWeight: 500, color: 'var(--error)' }}>Reconciliation Required</div><div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Provider event conflicts with internal record. Verify before taking further action.</div></div>
              </div>
            </div>
          )}
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 13, marginBottom: 12 }}>Linked Records</h3>
            <Link to={`/customers/${c.id}`} style={{ fontSize: 13, color: 'var(--orange-deep)', display: 'block', marginBottom: 4 }}>Customer: {c.name}</Link>
            {app && <Link to={`/applications/${app.id}`} style={{ fontSize: 13, color: 'var(--orange-deep)' }}>Application: {app.ref}</Link>}
          </Card>
          <Card>
            <h3 style={{ fontSize: 13, marginBottom: 12 }}>Payment Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
              <Row label="Amount" value={`₹${p.amount.toLocaleString()} ${p.currency}`} />
              <Row label="Method" value={p.method} />
              <Row label="Status" value={p.status} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>{label}</span><span style={{ fontWeight: 500 }}>{value}</span></div>;
}
