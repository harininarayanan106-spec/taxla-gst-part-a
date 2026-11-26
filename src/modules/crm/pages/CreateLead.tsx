import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button, Card, Field, PageHeader } from '../../../components/ui';
import { customers, employees, addLeadAsync, syncDatabaseState } from '../../../data/mockData';

export function CreateLead() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState('WhatsApp');
  const [service, setService] = useState('MSME/Udyam');
  const [notes, setNotes] = useState('');
  const [assignedTo, setAssignedTo] = useState<number | null>(employees[0]?.id ?? null);
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [showDuplicate, setShowDuplicate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setRefreshKey] = useState(0);

  useEffect(() => {
    syncDatabaseState();
    const handleUpdate = () => setRefreshKey(k => k + 1);
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (!assignedTo) {
      const defaultEmp = employees.find(e => e.status === 'active') || employees[0];
      if (defaultEmp) {
        setAssignedTo(defaultEmp.id);
      }
    }
  }, [assignedTo, employees]);

  const checkDuplicate = (v: string) => {
    setPhone(v);
    if (v.replace(/\s/g, '').length >= 6) {
      setShowDuplicate(customers.some(c => c.phone.includes(v.replace(/\s/g, '').slice(-6))));
    } else {
      setShowDuplicate(false);
    }
  };

  const handleCreateLead = async () => {
    if (!name.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const newLead = await addLeadAsync({
        name: name.trim(),
        business: business.trim() || '—',
        phone: phone.trim() || '—',
        email: email.trim() || '',
        source,
        service,
        assignedTo: assignedTo ?? undefined,
        nextFollowUp,
        status: 'new',
      });

      navigate(`/leads/${newLead.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <PageHeader
        breadcrumbs={[{ label: 'Leads', to: '/leads' }, { label: 'New Lead' }]}
        title="Create New Lead"
        subtitle="Capture a new enquiry from any source."
      />

      <Card>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Field label="Contact name" required>
            <input
              className="input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              required
            />
          </Field>
          <Field label="Business name (optional)">
            <input
              className="input"
              value={business}
              onChange={e => setBusiness(e.target.value)}
              placeholder="e.g. Kumar Enterprises"
            />
          </Field>
          <Field label="Phone number" required>
            <input
              className="input"
              value={phone}
              onChange={e => checkDuplicate(e.target.value)}
              placeholder="+91 …"
              required
            />
          </Field>
          <Field label="Email (optional)">
            <input
              className="input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="email@example.in"
            />
          </Field>
          <Field label="Source" required>
            <select
              className="select"
              value={source}
              onChange={e => setSource(e.target.value)}
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="Direct">Direct</option>
              <option value="Referral">Referral</option>
              <option value="Website">Website</option>
            </select>
          </Field>
          <Field label="Service interest" required>
            <select
              className="select"
              value={service}
              onChange={e => setService(e.target.value)}
            >
              <option value="MSME/Udyam">MSME/Udyam</option>
              <option value="GST Registration">GST Registration</option>
              <option value="Company Incorporation">Company Incorporation</option>
            </select>
          </Field>
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Notes">
              <textarea
                className="textarea"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Any initial notes about this enquiry…"
              />
            </Field>
          </div>
          <Field label="Assign to">
            <select
              className="select"
              value={assignedTo ?? ''}
              onChange={e => setAssignedTo(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="" disabled>Select an employee</option>
              {(employees.filter(e => e.status === 'active').length > 0
                ? employees.filter(e => e.status === 'active')
                : employees
              ).map(e => (
                <option key={e.id} value={e.id}>
                  {e.name} – {e.email || e.role}{e.email && e.role ? ` (${e.role})` : ''}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Follow-up date">
            <input
              className="input"
              type="date"
              value={nextFollowUp}
              onChange={e => setNextFollowUp(e.target.value)}
            />
          </Field>
        </div>

        {showDuplicate && (
          <div style={{ marginTop: 16, padding: 12, background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-md)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <AlertTriangle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--warning)' }}>Possible duplicate detected</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>An existing customer or lead matches this phone number.</div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
          <Button variant="ghost" onClick={() => navigate('/leads')} icon={<ArrowLeft size={16} />}>Cancel</Button>
          <Button variant="primary" disabled={!name.trim()} onClick={handleCreateLead}>Create Lead</Button>
        </div>
      </Card>
    </div>
  );
}
