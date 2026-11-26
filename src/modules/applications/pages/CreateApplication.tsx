import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Search, ArrowRight, ArrowLeft, Plus, UserPlus } from 'lucide-react';
import { Button, Card, Badge, Field, Avatar } from '../../../components/ui';
import { customers, services, employees, addApplicationAsync, addCustomerAsync, syncDatabaseState } from '../../../data/mockData';
import { employeeService } from '../../../services/api/employee.service';

export function CreateApplication() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [serviceCode, setServiceCode] = useState('udyam');
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState<number | null>(() => {
    return employees.length > 0 ? employees[0].id : null;
  });
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [mode, setMode] = useState('manual');
  const [search, setSearch] = useState('');
  const [, setRefreshKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Employee fetch states
  const [employeesList, setEmployeesList] = useState<Array<{ id: number; name: string; email: string; role?: string }>>(() => {
    return employees.map(e => ({ id: e.id, name: e.name, email: e.email, role: e.role }));
  });
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(employees.length === 0);
  const [employeeLoadError, setEmployeeLoadError] = useState<string | null>(null);

  // Quick-add customer modal state
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustBusiness, setNewCustBusiness] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');

  const fetchEmployees = async () => {
    setIsLoadingEmployees(true);
    setEmployeeLoadError(null);
    try {
      const response = await employeeService.getEmployees({
        status: 'Active',
        limit: 100,
      });
      const eligible = (response?.items || []).filter(
        emp => emp.account_status?.toLowerCase() === 'active'
      );
      setEmployeesList(eligible);
      setAssignee(prev => {
        if (prev && eligible.some(e => e.id === prev)) {
          return prev;
        }
        return eligible.length > 0 ? eligible[0].id : null;
      });
    } catch (err) {
      console.error('Failed to load employees for assignment:', err);
      // If we don't already have employees from mockData/sync, show error
      if (employeesList.length === 0) {
        setEmployeeLoadError('Unable to load employees. Retry');
        setAssignee(null);
      }
    } finally {
      setIsLoadingEmployees(false);
    }
  };

  useEffect(() => {
    syncDatabaseState();
    fetchEmployees();
    const handleUpdate = () => {
      setRefreshKey(k => k + 1);
      if (employees.length > 0) {
        setEmployeesList(prev => prev.length === 0 ? employees.map(e => ({ id: e.id, name: e.name, email: e.email, role: e.role })) : prev);
        setAssignee(prev => prev ?? (employees.length > 0 ? employees[0].id : null));
      }
    };
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, []);

  useEffect(() => {
    if (step === 2 && employeesList.length === 0) {
      fetchEmployees();
    }
  }, [step]);

  const steps = ['Customer', 'Service', 'Application Setup', 'Review'];

  const filteredCustomers = customers.filter(c =>
    search === '' ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.business.toLowerCase().includes(search.toLowerCase())
  );

  const selectedCustomer = customers.find(c => c.id === customerId);
  const selectedService = services.find(s => s.code === serviceCode);
  const assignedEmployee = employeesList.find(e => e.id === assignee);

  const canProceed = () => {
    if (step === 0) return !!customerId;
    if (step === 1) return !!serviceCode && services.find(s => s.code === serviceCode)?.status === 'enabled';
    if (step === 2) return !isLoadingEmployees && !employeeLoadError && !!assignee;
    return true;
  };

  const handleQuickAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const created = await addCustomerAsync({
        name: newCustName.trim(),
        business: newCustBusiness.trim() || '—',
        phone: newCustPhone.trim() || '—',
      });
      setCustomerId(created.id);
      setShowAddCustomer(false);
      setNewCustName('');
      setNewCustBusiness('');
      setNewCustPhone('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreate = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const newApp = await addApplicationAsync({
        customerId: customerId ?? undefined,
        service: selectedService?.name || 'MSME / Udyam Registration',
        priority,
        assignedTo: assignee ?? undefined,
        stage: 'draft',
        sourceChannel: 'Direct',
        collectionMethod: 'hybrid',
      });
      navigate(`/applications/${newApp.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600 }}>Create Application</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>Create a new statutory service application.</p>
      </div>

      {/* Stepper */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 24, background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', overflow: 'hidden' }}>
        {steps.map((s, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              borderRight: i < steps.length - 1 ? '1px solid var(--border)' : 'none',
              background: step === i ? 'var(--orange-tint)' : 'transparent',
              cursor: 'pointer',
            }}
            onClick={() => i < step && setStep(i)}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 600,
                background: i < step ? 'var(--success)' : step === i ? 'var(--orange)' : 'var(--surface-3)',
                color: i <= step ? 'var(--white)' : 'var(--text-muted)',
              }}
            >
              {i < step ? <Check size={14} /> : i + 1}
            </div>
            <span style={{ fontSize: 13, fontWeight: step === i ? 600 : 400, color: step === i ? 'var(--orange-deep)' : 'var(--text-secondary)' }}>{s}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24 }}>
        <div>
          {step === 0 && (
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontSize: 15, marginBottom: 4 }}>Select Customer</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Search for an existing customer or create a new one.</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<UserPlus size={14} />}
                  onClick={() => setShowAddCustomer(!showAddCustomer)}
                >
                  {showAddCustomer ? 'Search Existing' : '+ Quick Add Customer'}
                </Button>
              </div>

              {showAddCustomer ? (
                <form onSubmit={handleQuickAddCustomer} style={{ padding: 16, border: '1px solid var(--orange-border)', borderRadius: 'var(--radius-md)', background: 'var(--orange-tint)', marginBottom: 16 }}>
                  <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>New Customer Details</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <Field label="Full Name" required>
                      <input className="input" placeholder="e.g. Ramesh Kumar" value={newCustName} onChange={e => setNewCustName(e.target.value)} required />
                    </Field>
                    <Field label="Business Name">
                      <input className="input" placeholder="e.g. Acme Enterprises" value={newCustBusiness} onChange={e => setNewCustBusiness(e.target.value)} />
                    </Field>
                    <Field label="Phone">
                      <input className="input" placeholder="+91 …" value={newCustPhone} onChange={e => setNewCustPhone(e.target.value)} />
                    </Field>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                      <Button variant="ghost" size="sm" onClick={() => setShowAddCustomer(false)}>Cancel</Button>
                      <Button variant="primary" size="sm" type="submit" disabled={!newCustName.trim()}>Save & Select</Button>
                    </div>
                  </div>
                </form>
              ) : (
                <>
                  <div style={{ position: 'relative', marginBottom: 16 }}>
                    <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
                    <input className="input" style={{ paddingLeft: 34 }} placeholder="Search by name or business…" value={search} onChange={e => setSearch(e.target.value)} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {filteredCustomers.length === 0 ? (
                      <div style={{ padding: 24, textAlign: 'center', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)' }}>
                        <p style={{ fontSize: 13, marginBottom: 12 }}>No matching customer found.</p>
                        <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => setShowAddCustomer(true)}>
                          Add Customer Now
                        </Button>
                      </div>
                    ) : (
                      filteredCustomers.map(c => (
                        <div
                          key={c.id}
                          onClick={() => setCustomerId(c.id)}
                          role="button"
                          tabIndex={0}
                          style={{
                            padding: 12,
                            border: `2px solid ${customerId === c.id ? 'var(--orange)' : 'var(--border)'}`,
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            background: customerId === c.id ? 'var(--orange-tint)' : 'var(--white)',
                          }}
                        >
                          <Avatar initials={c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'CU'} size={36} />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 500, fontSize: 14 }}>{c.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.business} · {c.city}</div>
                          </div>
                          {customerId === c.id && <Check size={18} style={{ color: 'var(--orange)' }} />}
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </Card>
          )}

          {step === 1 && (
            <Card>
              <h3 style={{ fontSize: 15, marginBottom: 4 }}>Select Service</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Choose the statutory service for this application.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {services.map(s => (
                  <div
                    key={s.code}
                    onClick={() => s.status === 'enabled' && setServiceCode(s.code)}
                    style={{
                      padding: 16,
                      border: `2px solid ${serviceCode === s.code ? 'var(--orange)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: s.status === 'enabled' ? 'pointer' : 'not-allowed',
                      opacity: s.status === 'enabled' ? 1 : 0.6,
                      background: serviceCode === s.code ? 'var(--orange-tint)' : 'var(--white)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <div style={{ fontWeight: 500 }}>{s.name}</div>
                      {s.status === 'enabled' ? <Badge variant="success" size="sm">Available</Badge> : s.status === 'planned' ? <Badge variant="warning" size="sm">Planned</Badge> : <Badge variant="neutral" size="sm">Not Configured</Badge>}
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{s.description}</p>
                    {s.status !== 'enabled' && <p style={{ fontSize: 12, color: 'var(--error)' }}>This service is not yet configured for live use.</p>}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card>
              <h3 style={{ fontSize: 15, marginBottom: 4 }}>Application Setup</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Configure the application details.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <Field label="Application title (optional)" helper="An internal name to help identify this application.">
                  <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Udyam for Kumar Enterprises" />
                </Field>
                <Field label="Assigned employee" required>
                  {isLoadingEmployees && employeesList.length === 0 ? (
                    <select className="select" disabled>
                      <option value="">Loading employees...</option>
                    </select>
                  ) : employeeLoadError && employeesList.length === 0 ? (
                    <div>
                      <select className="select" disabled style={{ borderColor: 'var(--error)' }}>
                        <option value="">Unable to load employees</option>
                      </select>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                        <span style={{ fontSize: 12, color: 'var(--error)' }}>Unable to load employees.</span>
                        <button
                          type="button"
                          onClick={fetchEmployees}
                          style={{
                            fontSize: 12,
                            color: 'var(--orange)',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            textDecoration: 'underline',
                            fontWeight: 600,
                          }}
                        >
                          Retry
                        </button>
                      </div>
                    </div>
                  ) : employeesList.length === 0 ? (
                    <div>
                      <select className="select" disabled>
                        <option value="">No eligible employees found</option>
                      </select>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        No eligible employees found.
                      </div>
                    </div>
                  ) : (
                    <select
                      className="select"
                      value={assignee ?? ''}
                      onChange={e => setAssignee(e.target.value ? Number(e.target.value) : null)}
                    >
                      <option value="" disabled>Select an employee</option>
                      {employeesList.map(e => (
                        <option key={e.id} value={e.id}>
                          {e.name} – {e.email}{e.role ? ` (${e.role})` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field label="Priority">
                  <select className="select" value={priority} onChange={e => setPriority(e.target.value as any)}>
                    <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
                  </select>
                </Field>
                <Field label="Processing mode" helper="Automation is available for configured and authorised services.">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[{ v: 'manual', l: 'Manual', d: 'Employee performs all steps' }, { v: 'assisted', l: 'Assisted', d: 'Mix of automation and manual work' }].map(m => (
                      <label key={m.v} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', background: mode === m.v ? 'var(--orange-tint)' : 'var(--white)' }}>
                        <input type="radio" name="mode" value={m.v} checked={mode === m.v} onChange={() => setMode(m.v)} style={{ accentColor: 'var(--orange)' }} />
                        <div><div style={{ fontSize: 13, fontWeight: 500 }}>{m.l}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.d}</div></div>
                      </label>
                    ))}
                  </div>
                </Field>
              </div>
            </Card>
          )}

          {step === 3 && (
            <Card>
              <h3 style={{ fontSize: 15, marginBottom: 4 }}>Review & Create</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>Confirm the details before creating the application.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <SummaryRow label="Customer" value={selectedCustomer ? `${selectedCustomer.name} — ${selectedCustomer.business}` : '—'} />
                <SummaryRow label="Service" value={selectedService?.name ?? '—'} />
                <SummaryRow
                  label="Assigned to"
                  value={
                    assignedEmployee
                      ? `${assignedEmployee.name}${assignedEmployee.email ? ` – ${assignedEmployee.email}` : ''}`
                      : '—'
                  }
                />
                <SummaryRow label="Priority" value={priority} />
                <SummaryRow label="Processing mode" value={mode} />
              </div>
              <div style={{ marginTop: 16, padding: 12, background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--warning)' }}>
                The application reference (e.g. TX-2026-XXXX) will be generated by the system after creation.
              </div>
            </Card>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
            <Button variant="secondary" onClick={() => step > 0 ? setStep(step - 1) : navigate('/applications')} icon={<ArrowLeft size={16} />}>Back</Button>
            {step < 3 ? (
              <Button variant="primary" disabled={!canProceed()} onClick={() => setStep(step + 1)}>Continue <ArrowRight size={16} /></Button>
            ) : (
              <Button variant="primary" onClick={handleCreate}>Create Application</Button>
            )}
          </div>
        </div>

        {/* Summary panel */}
        <Card>
          <h3 style={{ fontSize: 14, marginBottom: 12 }}>Application Summary</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div><div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Step {step + 1} of 4</div><div style={{ fontSize: 13, fontWeight: 500 }}>{steps[step]}</div></div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Customer</div>
              <div style={{ fontSize: 13 }}>{selectedCustomer?.name ?? 'Not selected'}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Service</div>
              <div style={{ fontSize: 13 }}>{selectedService?.name ?? 'Not selected'}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Assignment</div>
              <div style={{ fontSize: 13 }}>{assignedEmployee?.name ?? '—'}</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 500, textTransform: 'capitalize' }}>{value}</span>
    </div>
  );
}
