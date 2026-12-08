
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Users, X } from 'lucide-react';
import { PageHeader, Badge, Avatar, TableContainer, Button, Card, Field } from '../../../components/ui';
import { customers, getEmployee, addCustomerAsync, syncDatabaseState } from '../../../data/mockData';

export function CustomersPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [, setRefreshKey] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New customer form state
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    syncDatabaseState();
    const handleUpdate = () => setRefreshKey(k => k + 1);
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, []);

  const filtered = customers.filter(c =>
    q === '' ||
    c.name.toLowerCase().includes(q.toLowerCase()) ||
    c.business.toLowerCase().includes(q.toLowerCase()) ||
    c.phone.toLowerCase().includes(q.toLowerCase())
  );

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const newCust = await addCustomerAsync({
        name: name.trim(),
        business: business.trim() || '—',
        phone: phone.trim() || '—',
        email: email.trim() || '',
        city: city.trim() || '—',
      });

      // Reset form
      setName('');
      setBusiness('');
      setPhone('');
      setEmail('');
      setCity('');
      setIsModalOpen(false);

      // Navigate to new customer profile
      navigate(`/customers/${newCust.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="Central directory of all customer records."
        breadcrumbs={[{ label: 'Customers' }]}
        actions={
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => setIsModalOpen(true)}
          >
            New Customer
          </Button>
        }
      />

      <div style={{ position: 'relative', marginBottom: 16 }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
        <input
          className="input"
          style={{ paddingLeft: 34, width: 300 }}
          placeholder="Search by name, business or phone…"
          value={q}
          onChange={e => setQ(e.target.value)}
        />
      </div>

      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Business</th>
              <th>Phone</th>
              <th>City</th>
              <th>Applications</th>
              <th>Assigned</th>
              <th>Last Activity</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <Users size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    No customers found
                  </div>
                  <div style={{ fontSize: 13, marginBottom: 16 }}>
                    {q ? 'No customers match your search.' : 'You have not added any customer records yet.'}
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Plus size={14} />}
                    onClick={() => setIsModalOpen(true)}
                  >
                    Add First Customer
                  </Button>
                </td>
              </tr>
            ) : (
              filtered.map(c => {
                const emp = getEmployee(c.assignedTo) ?? {
                  name: 'Unassigned',
                };

                return (
                  <tr key={c.id} className="clickable" onClick={() => navigate(`/customers/${c.id}`)}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar
                          initials={c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'CU'}
                          size={32}
                        />
                        <span style={{ fontWeight: 500 }}>{c.name}</span>
                      </div>
                    </td>
                    <td>{c.business}</td>
                    <td style={{ fontSize: 12 }}>{c.phone}</td>
                    <td>{c.city}</td>
                    <td>
                      {c.appCount > 0 ? (
                        <Badge variant="info" size="sm">{c.appCount}</Badge>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>0</span>
                      )}
                    </td>
                    <td>{emp.name.split(' ')[0]}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {c.lastActivity ? c.lastActivity.slice(0, 10) : '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableContainer>

      {/* New Customer Modal */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setIsModalOpen(false)}
        >
          <div
            style={{ width: '100%', maxWidth: 500 }}
            onClick={e => e.stopPropagation()}
          >
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Create New Customer</h3>
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateCustomer}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <Field label="Customer Full Name" required>
                    <input
                      className="input"
                      placeholder="e.g. Ramesh Kumar"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      required
                      autoFocus
                    />
                  </Field>

                  <Field label="Business / Enterprise Name">
                    <input
                      className="input"
                      placeholder="e.g. Kumar Enterprises"
                      value={business}
                      onChange={e => setBusiness(e.target.value)}
                    />
                  </Field>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <Field label="Phone Number" required>
                      <input
                        className="input"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        required
                      />
                    </Field>
                    <Field label="City">
                      <input
                        className="input"
                        placeholder="e.g. Mumbai"
                        value={city}
                        onChange={e => setCity(e.target.value)}
                      />
                    </Field>
                  </div>

                  <Field label="Email Address">
                    <input
                      className="input"
                      type="email"
                      placeholder="e.g. ramesh@example.in"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </Field>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={!name.trim()}
                  >
                    Save Customer
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
