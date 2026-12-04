import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, Search, ArrowLeft, UserPlus, X, Building2, FileCheck2 } from 'lucide-react';
import { Button, Card, Field, Avatar } from '../../../components/ui';
import { customers, services, employees, addApplicationAsync, addCustomerAsync, syncDatabaseState } from '../../../data/mockData';
import { employeeService } from '../../../services/api/employee.service';

export function CreateApplication() {
  const navigate = useNavigate();
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [searchParams] = useSearchParams();
  // ?service=gst / ?service=udyam pre-selects the service (e.g. from a service page).
  const [serviceCode, setServiceCode] = useState(() => searchParams.get('service') || 'udyam');
  const [assignee, setAssignee] = useState<number | null>(() => {
    return employees.length > 0 ? employees[0].id : null;
  });
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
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

  const q = search.trim().toLowerCase();
  const filteredCustomers = customers.filter(c =>
    q === '' || c.name.toLowerCase().includes(q) || c.business.toLowerCase().includes(q) || (c.city || '').toLowerCase().includes(q)
  );

  const selectedCustomer = customers.find(c => c.id === customerId);
  const selectedService = services.find(s => s.code === serviceCode);
  const assignedEmployee = employeesList.find(e => e.id === assignee);
  const available = services.filter(s => s.status === 'enabled');
  const comingSoon = services.filter(s => s.status !== 'enabled');

  const serviceOk = selectedService?.status === 'enabled';
  const ready = !!customerId && serviceOk && !!assignee && !isSubmitting;
  const missing = [!customerId && 'a customer', !serviceOk && 'a service', !assignee && 'an officer'].filter(Boolean) as string[];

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
      setSearch('');
      setNewCustName('');
      setNewCustBusiness('');
      setNewCustPhone('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreate = async () => {
    if (!ready) return;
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

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'CU';

  return (
    <div className="ca">
      <button type="button" className="wiz-back" onClick={() => navigate(-1)}>
        <ArrowLeft size={14} /> Back
      </button>
      <h1 className="ca-title">New application</h1>
      <p className="ca-sub">Pick the customer, the service and who will handle it. You fill the form details on the next screen.</p>

      {/* 1. Customer */}
      <Card className="ca-section">
        <div className="ca-section-head">
          <span className={`ca-num ${customerId ? 'is-done' : ''}`}>{customerId ? <Check size={13} strokeWidth={3} /> : 1}</span>
          <div className="ca-section-text">
            <h3>Customer</h3>
            <p>Who is this application for?</p>
          </div>
          {!showAddCustomer && (
            <Button variant="secondary" size="sm" icon={<UserPlus size={14} />} onClick={() => setShowAddCustomer(true)}>
              New customer
            </Button>
          )}
        </div>

        {selectedCustomer && !showAddCustomer ? (
          <div className="ca-picked">
            <Avatar initials={initials(selectedCustomer.name)} size={36} />
            <div className="ca-picked-text">
              <strong>{selectedCustomer.name}</strong>
              <span>{[selectedCustomer.business !== '—' && selectedCustomer.business, selectedCustomer.city].filter(Boolean).join(' · ')}</span>
            </div>
            <button type="button" className="ca-change" onClick={() => setCustomerId(null)}>Change</button>
          </div>
        ) : showAddCustomer ? (
          <form onSubmit={handleQuickAddCustomer} className="ca-new">
            <div className="ca-grid-3">
              <Field label="Full name" required>
                <input className="input" placeholder="e.g. Ramesh Kumar" value={newCustName} onChange={e => setNewCustName(e.target.value)} required autoFocus />
              </Field>
              <Field label="Business name">
                <input className="input" placeholder="e.g. Kumar Enterprises" value={newCustBusiness} onChange={e => setNewCustBusiness(e.target.value)} />
              </Field>
              <Field label="Mobile">
                <input className="input" placeholder="10-digit number" value={newCustPhone} onChange={e => setNewCustPhone(e.target.value)} />
              </Field>
            </div>
            <div className="ca-new-actions">
              <Button variant="ghost" size="sm" icon={<X size={14} />} onClick={() => setShowAddCustomer(false)}>Cancel</Button>
              <Button variant="primary" size="sm" type="submit" disabled={!newCustName.trim() || isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save customer'}
              </Button>
            </div>
          </form>
        ) : (
          <>
            <div className="udy-search ca-search">
              <Search size={15} />
              <input className="input" placeholder="Search by name, business or city…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="ca-list">
              {filteredCustomers.length === 0 ? (
                <div className="ca-empty">
                  No customer found{q ? ` for “${search}”` : ''}.{' '}
                  <button type="button" className="ca-change" onClick={() => { setNewCustName(search); setShowAddCustomer(true); }}>
                    Add as new customer
                  </button>
                </div>
              ) : (
                filteredCustomers.map(c => (
                  <button key={c.id} type="button" className="ca-item" onClick={() => setCustomerId(c.id)}>
                    <Avatar initials={initials(c.name)} size={30} />
                    <span className="ca-item-text">
                      <strong>{c.name}</strong>
                      <span>{[c.business !== '—' && c.business, c.city].filter(Boolean).join(' · ')}</span>
                    </span>
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </Card>

      {/* 2. Service */}
      <Card className="ca-section">
        <div className="ca-section-head">
          <span className={`ca-num ${serviceOk ? 'is-done' : ''}`}>{serviceOk ? <Check size={13} strokeWidth={3} /> : 2}</span>
          <div className="ca-section-text">
            <h3>Service</h3>
            <p>What do they need?</p>
          </div>
        </div>
        <div className="ca-services">
          {available.map(s => (
            <button
              key={s.code}
              type="button"
              className={`ca-service ${serviceCode === s.code ? 'is-selected' : ''}`}
              onClick={() => setServiceCode(s.code)}
            >
              <span className="ca-service-icon">{serviceCode === s.code ? <Check size={16} strokeWidth={3} /> : <FileCheck2 size={16} />}</span>
              <span className="ca-service-text">
                <strong>{s.name}</strong>
                <span>{s.description}</span>
              </span>
            </button>
          ))}
        </div>
        {comingSoon.length > 0 && (
          <div className="ca-soon">Coming soon: {comingSoon.map(s => s.name).join(', ')}</div>
        )}
      </Card>

      {/* 3. Assign */}
      <Card className="ca-section">
        <div className="ca-section-head">
          <span className={`ca-num ${assignee ? 'is-done' : ''}`}>{assignee ? <Check size={13} strokeWidth={3} /> : 3}</span>
          <div className="ca-section-text">
            <h3>Who will handle it</h3>
            <p>The officer gets this application in their list.</p>
          </div>
        </div>
        <div className="ca-grid-2">
          <Field label="Officer" required>
            {isLoadingEmployees && employeesList.length === 0 ? (
              <select className="select" disabled><option>Loading…</option></select>
            ) : employeeLoadError && employeesList.length === 0 ? (
              <div>
                <select className="select" disabled style={{ borderColor: 'var(--error)' }}><option>Could not load officers</option></select>
                <button type="button" className="ca-change" style={{ marginTop: 6 }} onClick={fetchEmployees}>Try again</button>
              </div>
            ) : employeesList.length === 0 ? (
              <select className="select" disabled><option>No active officers found</option></select>
            ) : (
              <select className="select" value={assignee ?? ''} onChange={e => setAssignee(e.target.value ? Number(e.target.value) : null)}>
                <option value="" disabled>Choose an officer</option>
                {employeesList.map(e => (
                  <option key={e.id} value={e.id}>{e.name}{e.role ? ` — ${e.role}` : ''}</option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Priority">
            <div className="ca-seg">
              {(['low', 'medium', 'high'] as const).map(p => (
                <button key={p} type="button" className={`ca-seg-btn tone-${p} ${priority === p ? 'is-on' : ''}`} onClick={() => setPriority(p)}>
                  {p === 'low' ? 'Low' : p === 'medium' ? 'Normal' : 'Urgent'}
                </button>
              ))}
            </div>
          </Field>
        </div>
      </Card>

      {/* Create bar */}
      <div className="ca-bar">
        <div className="ca-bar-text">
          {ready ? (
            <>
              <Building2 size={16} />
              <span>
                <strong>{selectedService?.name}</strong> for <strong>{selectedCustomer?.name}</strong>, handled by <strong>{assignedEmployee?.name}</strong>
              </span>
            </>
          ) : (
            <span>Choose {missing.join(', ').replace(/, ([^,]*)$/, ' and $1')} to continue.</span>
          )}
        </div>
        <div className="ca-bar-actions">
          <Button variant="ghost" onClick={() => navigate('/applications')}>Cancel</Button>
          <Button variant="primary" disabled={!ready} onClick={handleCreate}>
            {isSubmitting ? 'Creating…' : 'Create application'}
          </Button>
        </div>
      </div>
    </div>
  );
}
