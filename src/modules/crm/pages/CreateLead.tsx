import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button, Card, Field, PageHeader } from '../../../components/ui';
import { customers, employees } from '../../../data/mockData';

export function CreateLead() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [showDuplicate, setShowDuplicate] = useState(false);

  const checkDuplicate = (v: string) => {
    setPhone(v);
    setShowDuplicate(customers.some(c => c.phone.includes(v.replace(/\s/g, '').slice(-6))));
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <PageHeader breadcrumbs={[{ label: 'Leads', to: '/leads' }, { label: 'New Lead' }]} title="Create New Lead" subtitle="Capture a new enquiry from any source." />

      <Card>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Contact name" required><input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Full name" /></Field>
          <Field label="Business name (optional)"><input className="input" placeholder="Business or company" /></Field>
          <Field label="Phone number" required><input className="input" value={phone} onChange={e => checkDuplicate(e.target.value)} placeholder="+91 …" /></Field>
          <Field label="Email (optional)"><input className="input" type="email" placeholder="email@example.in" /></Field>
          <Field label="Source" required><select className="select"><option>WhatsApp</option><option>Direct</option><option>Referral</option><option>Website</option></select></Field>
          <Field label="Service interest" required><select className="select"><option>MSME/Udyam</option><option>GST Registration</option><option>Company Incorporation</option></select></Field>
          <div style={{ gridColumn: '1 / -1' }}><Field label="Notes"><textarea className="textarea" placeholder="Any initial notes about this enquiry…" /></Field></div>
          <Field label="Assign to"><select className="select">{employees.filter(e => e.status === 'active').map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select></Field>
          <Field label="Follow-up date"><input className="input" type="date" /></Field>
        </div>

        {showDuplicate && (
          <div style={{ marginTop: 16, padding: 12, background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-md)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <AlertTriangle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--warning)' }}>Possible duplicate detected</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>An existing customer or lead may match this phone number. Please review before creating a duplicate.</div>
              <Button variant="secondary" size="sm" style={{ marginTop: 8 }}>View matching record</Button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
          <Button variant="ghost" onClick={() => navigate('/leads')} icon={<ArrowLeft size={16} />}>Cancel</Button>
          <Button variant="primary" onClick={() => navigate('/leads/l1')}>Create Lead</Button>
        </div>
      </Card>
    </div>
  );
}
