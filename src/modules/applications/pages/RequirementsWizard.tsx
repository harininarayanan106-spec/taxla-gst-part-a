import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Check, ArrowLeft, ArrowRight, Save, AlertTriangle, Sparkles } from 'lucide-react';
import { Button, Card, Field, ProgressBar, Badge } from '../../../components/ui';
import { udyamSteps, getApplication, getCustomer } from '../../../data/mockData';

export function RequirementsWizard() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const app = getApplication(applicationId || 'a3');
  const customer = getCustomer(app.customerId);

  const completed = ['business', 'person', 'contact', 'address'];
  const isReview = step === udyamSteps.length - 1;

  // Popover state for document evidence snippet
  const [previewSnippet, setPreviewSnippet] = useState<{ label: string; docName: string; val: string } | null>(null);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <Link to={`/applications/${app.id}`} style={{ fontSize: 13, color: 'var(--orange-deep)', display: 'flex', alignItems: 'center', gap: 4 }}>
          ← Back to {app.ref}
        </Link>
        <Link to={`/applications/${app.id}/auto-fill-review`} style={{ fontSize: 12, fontWeight: 600, color: 'var(--orange-deep)' }}>
          View Dedicated Auto-Fill Review Table →
        </Link>
      </div>

      {/* Top Banner when document extraction populates fields */}
      <div
        style={{
          padding: '12px 16px',
          background: 'var(--orange-tint)',
          border: '1px solid var(--orange-border)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={18} style={{ color: 'var(--orange-deep)' }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--orange-deep)' }}>
              Information extracted from 4 WhatsApp documents.
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Fields are pre-filled with candidate values. Review the source tags before confirming.
            </div>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(`/applications/${app.id}/auto-fill-review`)}
        >
          Open Auto-Fill Review Table
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', gap: 24 }}>
        {/* Left stepper */}
        <Card pad={false}>
          <div style={{ padding: '16px 16px 8px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 13 }}>Udyam Wizard</h3>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{app.ref}</p>
          </div>
          {udyamSteps.map((s, i) => {
            const isDone = completed.includes(s.id);
            const isActive = i === step;
            return (
              <button
                key={s.id}
                onClick={() => setStep(i)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '10px 16px',
                  border: 'none',
                  background: isActive ? 'var(--orange-tint)' : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  borderLeft: isActive ? '3px solid var(--orange)' : '3px solid transparent',
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    fontWeight: 600,
                    background: isDone ? 'var(--success)' : isActive ? 'var(--orange)' : 'var(--surface-3)',
                    color: isDone || isActive ? 'var(--white)' : 'var(--text-muted)',
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {isDone ? <Check size={12} /> : i + 1}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--orange-deep)' : 'var(--text-primary)' }}>
                    {s.label}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{s.description}</div>
                </div>
              </button>
            );
          })}
        </Card>

        {/* Main form */}
        <div>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 4 }}>{udyamSteps[step].label}</h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{udyamSteps[step].description}</p>
              </div>
              <Badge variant="orange" size="sm">
                Document-First Application
              </Badge>
            </div>

            {step === 0 && <BusinessForm onOpenSnippet={setPreviewSnippet} />}
            {step === 1 && <PersonForm onOpenSnippet={setPreviewSnippet} />}
            {step === 2 && <ContactForm />}
            {step === 3 && <AddressForm onOpenSnippet={setPreviewSnippet} />}
            {step === 4 && <BankForm onOpenSnippet={setPreviewSnippet} navigate={navigate} appId={app.id} />}
            {step === 5 && <ActivityForm />}
            {step === 6 && <EnterpriseForm />}
            {step === 7 && <DeclarationsForm />}
            {isReview && <ReviewStep customer={customer} />}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <Button
                variant="secondary"
                onClick={() => (step > 0 ? setStep(step - 1) : navigate(`/applications/${app.id}`))}
                icon={<ArrowLeft size={16} />}
              >
                Back
              </Button>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button variant="ghost" icon={<Save size={16} />}>
                  Save Draft
                </Button>
                {step < udyamSteps.length - 1 ? (
                  <Button variant="primary" onClick={() => setStep(step + 1)}>
                    Save & Continue <ArrowRight size={16} />
                  </Button>
                ) : (
                  <Button variant="primary">Submit for Review</Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Right summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 13, marginBottom: 12 }}>Form Source Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Extracted from Docs:</span>
                <strong>14 fields (82%)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Customer WhatsApp:</span>
                <strong>2 fields (12%)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Discrepancies:</span>
                <strong style={{ color: 'var(--error)' }}>1 field (Bank)</strong>
              </div>
            </div>
          </Card>

          <Card>
            <h3 style={{ fontSize: 13, marginBottom: 12 }}>Step Completion</h3>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: 'var(--text-secondary)' }}>Verified Fields</span>
                <span className="tabular">85%</span>
              </div>
              <ProgressBar value={85} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {udyamSteps.map((s, i) => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  {completed.includes(s.id) ? (
                    <Check size={14} style={{ color: 'var(--success)' }} />
                  ) : i === step ? (
                    <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid var(--orange)', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 14, height: 14, borderRadius: '50%', border: '1px solid var(--border-strong)', flexShrink: 0 }} />
                  )}
                  <span style={{ color: completed.includes(s.id) ? 'var(--text-primary)' : 'var(--text-muted)' }}>{s.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Snippet Popover Modal if clicked */}
      {previewSnippet && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setPreviewSnippet(null)}>
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', width: 440, padding: 20, boxShadow: 'var(--shadow-lg)' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h4 style={{ fontSize: 14, fontWeight: 600 }}>Source Evidence: {previewSnippet.label}</h4>
              <button className="btn btn-ghost btn-sm" onClick={() => setPreviewSnippet(null)}>✕</button>
            </div>
            <div style={{ padding: 12, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: 12 }}>
              <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Source File: {previewSnippet.docName}</div>
              <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--mono)' }}>{previewSnippet.val}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
              <Button variant="secondary" size="sm" onClick={() => setPreviewSnippet(null)}>Close</Button>
              <Button variant="primary" size="sm" onClick={() => navigate(`/documents/intelligence/qd-2`)}>Open Document Workspace</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SourceTag({ type, doc, onInspect }: { type: 'extracted' | 'customer' | 'conflict' | 'confirmed'; doc?: string; onInspect?: () => void }) {
  return (
    <button
      onClick={onInspect}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        background: type === 'extracted' ? '#F2E8FA' : type === 'conflict' ? 'var(--error-bg)' : 'var(--surface-3)',
        color: type === 'extracted' ? '#6B46C1' : type === 'conflict' ? 'var(--error)' : 'var(--text-secondary)',
        border: 'none',
        borderRadius: 4,
        padding: '1px 6px',
        fontSize: 10,
        fontWeight: 600,
        cursor: onInspect ? 'pointer' : 'default',
        marginLeft: 6,
      }}
      title="Click to inspect source evidence"
    >
      {type === 'extracted' && '📄 Extracted'}
      {type === 'conflict' && '⚠️ Conflict'}
      {type === 'customer' && '💬 WhatsApp'}
      {doc && ` (${doc})`}
    </button>
  );
}

function BusinessForm({ onOpenSnippet }: { onOpenSnippet: (s: any) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field
        label="Enterprise name"
        required
        helper="Extracted from PAN_Card_Enterprise.pdf"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <input className="input" defaultValue="Mehta Tech Solutions LLP" />
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <SourceTag type="extracted" doc="PAN_Card_Enterprise.pdf" onInspect={() => onOpenSnippet({ label: 'Enterprise Name', docName: 'PAN_Card_Enterprise.pdf', val: 'MEHTA TECH SOLUTIONS LLP' })} />
          </div>
        </div>
      </Field>

      <Field label="Enterprise type" required>
        <select className="select" defaultValue="LLP">
          <option value="Proprietorship">Proprietorship</option>
          <option value="Partnership">Partnership</option>
          <option value="LLP">LLP</option>
          <option value="Private Limited">Private Limited</option>
        </select>
        <SourceTag type="customer" doc="WhatsApp Choice" />
      </Field>

      <Field label="Official email" required>
        <input className="input" type="email" defaultValue="arjun@mehtatech.in" />
        <SourceTag type="extracted" doc="Electricity_Bill_Factory.pdf" onInspect={() => onOpenSnippet({ label: 'Official Email', docName: 'Electricity_Bill_Factory.pdf', val: 'arjun@mehtatech.in' })} />
      </Field>

      <Field label="Enterprise PAN" required>
        <input className="input" style={{ fontFamily: 'var(--mono)' }} defaultValue="AAAFM1234E" />
        <SourceTag type="extracted" doc="PAN_Card_Enterprise.pdf" onInspect={() => onOpenSnippet({ label: 'Enterprise PAN', docName: 'PAN_Card_Enterprise.pdf', val: 'AAAFM1234E' })} />
      </Field>
    </div>
  );
}

function PersonForm({ onOpenSnippet }: { onOpenSnippet: (s: any) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Authorised Partner / Signatory Name" required>
        <input className="input" defaultValue="Arjun Ramesh Mehta" />
        <SourceTag type="extracted" doc="MehtaTech_Aadhaar_Card.pdf" onInspect={() => onOpenSnippet({ label: 'Applicant Name', docName: 'MehtaTech_Aadhaar_Card.pdf', val: 'ARJUN RAMESH MEHTA' })} />
      </Field>

      <Field label="Gender" required>
        <select className="select" defaultValue="Male">
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>
      </Field>

      <Field label="Aadhaar number (masked)" required helper="Masked per UIDAI compliance">
        <input className="input" style={{ fontFamily: 'var(--mono)' }} defaultValue="XXXX-XXXX-9142" />
        <SourceTag type="extracted" doc="MehtaTech_Aadhaar_Card.pdf" />
      </Field>

      <Field label="Signatory PAN" required>
        <input className="input" style={{ fontFamily: 'var(--mono)' }} defaultValue="AAAFM1234E" />
        <SourceTag type="extracted" doc="PAN_Card_Enterprise.pdf" />
      </Field>
    </div>
  );
}

function ContactForm() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Mobile number (WhatsApp Active)" required>
        <input className="input" defaultValue="+91 90040 55219" />
        <SourceTag type="customer" doc="WhatsApp Inbound" />
      </Field>
      <Field label="Email ID" required>
        <input className="input" type="email" defaultValue="arjun@mehtatech.in" />
        <SourceTag type="extracted" doc="Electricity Bill" />
      </Field>
    </div>
  );
}

function AddressForm({ onOpenSnippet }: { onOpenSnippet: (s: any) => void }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div style={{ gridColumn: '1 / -1' }}>
        <Field label="Premises / Plant Address" required>
          <input className="input" defaultValue="Plot 48, Electronics Zone, Hinjewadi Phase 1, Pune 411057" />
          <SourceTag type="extracted" doc="Electricity_Bill_Factory.pdf" onInspect={() => onOpenSnippet({ label: 'Address', docName: 'Electricity_Bill_Factory.pdf', val: 'Plot 48, Electronics Zone, Hinjewadi Phase 1, Pune 411057' })} />
        </Field>
      </div>
      <Field label="City" required><input className="input" defaultValue="Pune" /></Field>
      <Field label="State" required><select className="select" defaultValue="Maharashtra"><option>Maharashtra</option><option>Gujarat</option></select></Field>
      <Field label="PIN Code" required><input className="input" defaultValue="411057" /></Field>
    </div>
  );
}

function BankForm({ onOpenSnippet, navigate, appId }: { onOpenSnippet: any; navigate: any; appId: string }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Bank Account Number" required helper="Discrepancy detected between Cheque OCR & profile">
        <input className="input" style={{ fontFamily: 'var(--mono)' }} defaultValue="50200084719283" />
        <SourceTag type="conflict" doc="HDFC_Bank_Cancelled_Cheque.pdf" onInspect={() => onOpenSnippet({ label: 'Bank Account', docName: 'HDFC_Bank_Cancelled_Cheque.pdf', val: '50200084719283 vs Profile 50200084719288' })} />
      </Field>
      <Field label="IFSC Code" required>
        <input className="input" style={{ fontFamily: 'var(--mono)' }} defaultValue="HDFC0001208" />
        <SourceTag type="extracted" doc="HDFC_Bank_Cancelled_Cheque.pdf" />
      </Field>
      <Field label="Bank Name"><input className="input" defaultValue="HDFC Bank Ltd" /></Field>
      <Field label="Branch"><input className="input" defaultValue="Hinjewadi IT Park" /></Field>

      <div style={{ gridColumn: '1 / -1', padding: 12, background: 'var(--error-bg)', border: '1px solid var(--error-border)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--error)' }}>
          <AlertTriangle size={16} />
          <span>Conflict detected: Cheque OCR extracted <strong>...83</strong> whereas prior profile has <strong>...88</strong>.</span>
        </div>
        <Button variant="primary" size="sm" onClick={() => navigate(`/applications/${appId}/auto-fill-review`)}>
          Compare in Auto-Fill Review →
        </Button>
      </div>
    </div>
  );
}

function ActivityForm() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div style={{ gridColumn: '1 / -1' }}>
        <Field label="NIC 2-Digit Main Activity Code" required>
          <select className="select" defaultValue="62">
            <option value="62">62 — Computer programming, consultancy and related services</option>
            <option value="28">28 — Manufacture of structural metal products</option>
          </select>
        </Field>
      </div>
      <Field label="Activity Type" required>
        <select className="select" defaultValue="Service"><option>Service</option><option>Manufacturing</option></select>
      </Field>
    </div>
  );
}

function EnterpriseForm() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <Field label="Total Investment in Plant & Machinery (₹)" required helper="Awaiting customer confirmation">
        <input className="input" placeholder="Pending customer WhatsApp response" />
        <SourceTag type="conflict" doc="Missing" />
      </Field>
      <Field label="Previous Year Turnover (₹)" required>
        <input className="input" placeholder="Pending customer WhatsApp response" />
        <SourceTag type="conflict" doc="Missing" />
      </Field>
      <Field label="Number of Employees" required>
        <input className="input" defaultValue="14" />
        <SourceTag type="customer" doc="WhatsApp Followup" />
      </Field>
    </div>
  );
}

function DeclarationsForm() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {[
        'I declare that the information provided is true and correct to the best of my knowledge.',
        'I confirm that this enterprise has not previously registered under Udyam or UAM.',
        'I consent to the statutory processing of this data for MSME Registration purposes.',
      ].map((d, i) => (
        <label key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>
          <input type="checkbox" className="checkbox" defaultChecked style={{ marginTop: 2 }} />
          <span style={{ fontSize: 13 }}>{d}</span>
        </label>
      ))}
    </div>
  );
}

function ReviewStep({ customer }: { customer: any }) {
  return (
    <div>
      <div style={{ padding: 12, background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--warning)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertTriangle size={16} /> 1 conflict in Bank Account and 2 missing metrics require resolution before statutory submission.
      </div>
      <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Summary of Populated Details for {customer.name}</h4>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
          Enterprise: Mehta Tech Solutions LLP · Constitution: LLP · PAN: AAAFM1234E · Aadhaar: XXXX-XXXX-9142.
        </div>
      </div>
    </div>
  );
}
