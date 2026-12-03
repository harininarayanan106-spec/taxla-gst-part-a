import { type ReactNode, useState } from 'react';
import { ArrowRight, ArrowLeft, Upload, CheckCircle2, FileText, ShieldCheck, Clock } from 'lucide-react';
import { Button, Card, Field, Badge } from '../../../components/ui';
import { BrandLogo, AincuruSealBadge } from '../../../components/BrandLogo';
import { applications, payments, customers } from '../../../data/mockData';

function PublicHeader() {
  return (
    <div style={{ borderBottom: '1px solid var(--border)', background: 'var(--white)', padding: '14px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <BrandLogo variant="horizontal" height={36} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AincuruSealBadge size={22} />
      </div>
    </div>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    // body/#root are overflow:hidden app-wide (the staff shell scrolls internally), so the public
    // pages must be their own scroll container or long form steps get cut off.
    <div
      id="public-scroll"
      style={{
        height: '100dvh',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        background: 'var(--surface-1)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <PublicHeader />
      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px' }}>
        <div style={{ width: '100%', maxWidth: 720 }}>{children}</div>
      </div>
      <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
        AINCURU LLP · Secure customer portal · Your information is protected
      </div>
    </div>
  );
}

export function PublicRequirements() {
  const [collectionMethod, setCollectionMethod] = useState<'form' | 'whatsapp'>('form');
  const [step, setStep] = useState(0);
  const steps = ['Business', 'Contact', 'Address', 'Review'];
  const activeApp = applications[0];
  const appRef = activeApp?.ref || 'TX-NEW';

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>{activeApp?.service || 'Statutory Application Requirements'}</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            Government of India Statutory Certificate · Application Ref: <strong>{appRef}</strong>
          </p>
        </div>
        <Badge variant="orange" size="sm">
          AINCURU Verified
        </Badge>
      </div>

      {/* Dual Collection Method Choice Banner */}
      <div
        style={{
          margin: '18px 0',
          padding: 14,
          background: 'var(--surface-2)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          Choose How You Wish to Submit Requirements:
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button
            type="button"
            onClick={() => setCollectionMethod('form')}
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              border: collectionMethod === 'form' ? '2px solid var(--orange)' : '1px solid var(--border)',
              background: collectionMethod === 'form' ? 'var(--orange-tint)' : 'var(--white)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: collectionMethod === 'form' ? 'var(--orange-deep)' : 'var(--text-primary)' }}>
              1. Complete Form Online
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
              Step-by-step verified web form with instant field checks.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCollectionMethod('whatsapp')}
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              border: collectionMethod === 'whatsapp' ? '2px solid #218653' : '1px solid var(--border)',
              background: collectionMethod === 'whatsapp' ? '#E6F4EE' : 'var(--white)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, color: collectionMethod === 'whatsapp' ? '#218653' : 'var(--text-primary)' }}>
              2. Skip Form & Drop Files on WhatsApp
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
              Send photos/PDFs of your Aadhaar & PAN directly in our chat.
            </div>
          </button>
        </div>
      </div>

      {collectionMethod === 'whatsapp' ? (
        <div style={{ padding: 20, background: '#E6F4EE', border: '1px solid #B8DEC9', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#218653', marginBottom: 8 }}>
            WhatsApp Document-First Collection Active
          </h3>
          <p style={{ fontSize: 13, color: '#333', maxWidth: 500, margin: '0 auto 16px', lineHeight: 1.5 }}>
            You do <strong>not</strong> need to fill out this form manually! Simply open WhatsApp and send your Aadhaar, PAN, Bank Statement/Cheque, and Address Proof.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
            <a
              href={`https://wa.me/918040008900?text=Hi%20TAXLA,%20submitting%20documents%20for%20${appRef}`}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '10px 18px',
                background: '#218653',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Open WhatsApp (+91 80 4000 8900) ↗
            </a>
            <Button variant="secondary" onClick={() => setCollectionMethod('form')}>
              Review Pre-Filled Form Values
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Pre-fill Notice Banner */}
          <div
            style={{
              padding: '10px 14px',
              background: '#FDF1E3',
              border: '1px solid var(--orange-border)',
              borderRadius: 'var(--radius-md)',
              fontSize: 12,
              color: 'var(--orange-deep)',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <span>✨</span>
            <span>
              <strong>Online Statutory Submission:</strong> Please enter or verify your details below. Our operations team will verify all evidence against statutory databases.
            </span>
          </div>

          <div style={{ display: 'flex', gap: 4, marginBottom: 24 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                    background: i <= step ? 'var(--orange)' : 'var(--surface-3)',
                    color: i <= step ? 'var(--white)' : 'var(--text-muted)',
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s}</div>
              </div>
            ))}
          </div>

          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field label="Enterprise Name" required helper="Legal business entity name">
                <input className="input" placeholder="e.g. Acme Technologies LLP" />
              </Field>
              <Field label="Enterprise Type" required helper="Confirmed during qualification">
                <select className="select" defaultValue="Partnership / LLP">
                  <option value="Proprietorship">Proprietorship</option>
                  <option value="Partnership / LLP">Partnership / LLP</option>
                  <option value="Private Limited">Private Limited</option>
                </select>
              </Field>
              <Field label="Enterprise PAN" required helper="10-character PAN number">
                <input className="input" placeholder="ABCDE1234F" style={{ fontFamily: 'var(--mono)' }} />
              </Field>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field label="Authorised Person Name" required helper="As per Aadhaar card">
                <input className="input" placeholder="Full legal name" />
              </Field>
              <Field label="Mobile Number" required helper="Verified mobile number">
                <input className="input" placeholder="+91 98765 43210" />
              </Field>
              <Field label="Official Email" required>
                <input className="input" type="email" placeholder="name@company.com" />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Field label="Registered Plant / Premises Address" required helper="As per utility or rent agreement">
                <input className="input" placeholder="Plot / Flat / Street address" />
              </Field>
              <Field label="City" required>
                <input className="input" placeholder="City name" />
              </Field>
              <Field label="PIN Code" required>
                <input className="input" placeholder="6-digit PIN code" />
              </Field>
            </div>
          )}

          {step === 3 && (
            <div style={{ padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Review your statutory information</h3>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Please review the information before final confirmation. Our operations team will verify all evidence against statutory databases.
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
            <Button
              variant="secondary"
              onClick={() => (step > 0 ? setStep(step - 1) : undefined)}
              icon={<ArrowLeft size={16} />}
              disabled={step === 0}
            >
              Back
            </Button>
            {step < steps.length - 1 ? (
              <Button variant="primary" onClick={() => setStep(step + 1)}>
                Continue <ArrowRight size={16} />
              </Button>
            ) : (
              <Button variant="primary" icon={<CheckCircle2 size={16} />}>
                Confirm & Submit Information
              </Button>
            )}
          </div>
        </>
      )}
    </Card>
  );
}

export function PublicDocuments() {
  return (
    <Card>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Upload Documents</h1>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>Please upload the required documents for your application.</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[
          { name: 'Aadhaar Card', required: true, uploaded: false },
          { name: 'PAN Card', required: true, uploaded: false },
          { name: 'Bank Statement / Cancelled Cheque', required: false, uploaded: false },
        ].map((d, i) => (
          <div key={i} style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{d.name} {d.required && <span style={{ color: 'var(--error)' }}>*</span>}</div>
                {d.uploaded ? <Badge variant="success" size="sm">Uploaded</Badge> : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Not uploaded</span>}
              </div>
              <Button variant={d.uploaded ? 'ghost' : 'primary'} size="sm" icon={<Upload size={14} />}>{d.uploaded ? 'Replace' : 'Upload'}</Button>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '2px dashed var(--border-strong)', textAlign: 'center' }}>
        <Upload size={24} style={{ color: 'var(--text-muted)' }} />
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8 }}>Drag and drop files here, or click "Upload"</p>
      </div>
    </Card>
  );
}

export function PublicConfirm() {
  const activeApp = applications[0];
  const activeCust = customers[0];

  const details = {
    'Enterprise Name': activeCust?.business || activeCust?.name || 'Pending Entry',
    'Contact Person': activeCust?.name || 'Pending Entry',
    'Mobile': activeCust?.phone || 'Pending Entry',
    'City': activeCust?.city || 'Pending Entry',
    'Application Reference': activeApp?.ref || 'TX-NEW',
  };

  return (
    <Card>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Confirm Your Information</h1>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>Please review and confirm the information submitted for your application.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {Object.entries(details).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{k}</span><span style={{ fontSize: 13, fontWeight: 500 }}>{v}</span>
          </div>
        ))}
      </div>
      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 24, padding: 12, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
        <input type="checkbox" className="checkbox" style={{ marginTop: 2 }} />
        <span style={{ fontSize: 13 }}>I confirm that the information provided is true and correct.</span>
      </label>
      <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <Button variant="secondary" block>Edit Information</Button>
        <Button variant="primary" block>Confirm & Submit</Button>
      </div>
    </Card>
  );
}

export function PublicPayment() {
  const activeApp = applications[0];
  const activePayment = payments[0];
  const amount = activePayment?.amount || 2500;
  const appRef = activePayment?.ref || activeApp?.ref || 'TX-NEW';
  const serviceTitle = activeApp?.service || 'Statutory Application';

  return (
    <Card>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Payment</h1>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>Complete the payment for your {serviceTitle}.</p>
      <div style={{ padding: 20, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', marginBottom: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Amount Due</div>
        <div style={{ fontSize: 36, fontWeight: 700, fontFamily: 'var(--mono)', marginTop: 4 }} className="tabular">₹{amount.toLocaleString()}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{serviceTitle} · {appRef}</div>
      </div>
      <div style={{ padding: 12, background: 'var(--info-bg)', border: '1px solid var(--info-border)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--info)', marginBottom: 16 }}>
        <ShieldCheck size={14} style={{ display: 'inline', marginRight: 4 }} />
        You will be redirected to our secure payment provider. Never share card details via WhatsApp or chat.
      </div>
      <Button variant="primary" block>Proceed to Payment</Button>
    </Card>
  );
}

export function PublicTracking() {
  const activeApp = applications[0];
  const appRef = activeApp?.ref || 'TX-NEW';
  const serviceTitle = activeApp?.service || 'Statutory Application';

  const stages = [
    { label: 'Information Received', done: !!activeApp },
    { label: 'Documents Under Review', done: !!activeApp },
    { label: 'Validation Complete', done: false },
    { label: 'Employee Review', done: false, current: true },
    { label: 'Processing', done: false },
    { label: 'Outcome Available', done: false },
  ];
  return (
    <Card>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Application Status</h1>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>{appRef} · {serviceTitle}</p>
      <Badge variant="orange">{activeApp?.stage ? activeApp.stage.replace(/_/g, ' ') : 'Under Review'}</Badge>

      <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {stages.map((s, i) => (
          <div key={i} style={{ display: 'flex', gap: 12 }}>
            <div>
              {s.done ? <CheckCircle2 size={20} style={{ color: 'var(--success)' }} /> : s.current ? <Clock size={20} style={{ color: 'var(--orange)' }} /> : <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid var(--border-strong)' }} />}
            </div>
            <div style={{ fontSize: 14, fontWeight: s.current ? 600 : 400, color: s.done || s.current ? 'var(--text-primary)' : 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24, padding: 12, background: 'var(--info-bg)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--info)' }}>
        Your application is currently being reviewed by our team. No action needed from you at this time.
      </div>
    </Card>
  );
}

export function PublicOutcome() {
  const activeApp = applications[0];
  const appRef = activeApp?.ref || 'TX-NEW';
  const certificateNumber = activeApp?.stage === 'completed' ? 'UDYAM-CERT-VERIFIED' : 'PENDING-REGISTRATION';

  return (
    <Card>
      <div style={{ textAlign: 'center' }}>
        <CheckCircle2 size={48} style={{ color: 'var(--success)' }} />
        <h1 style={{ fontSize: 22, marginTop: 12, marginBottom: 4 }}>Registration Status</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>Official verification outcome for your statutory filing.</p>
      </div>
      <div style={{ padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Statutory Certificate / Registration Identifier</div>
        <div style={{ fontSize: 18, fontWeight: 600, fontFamily: 'var(--mono)' }}>{certificateNumber}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Application</span><span style={{ fontFamily: 'var(--mono)' }}>{appRef}</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Status</span><span>{activeApp?.stage ? activeApp.stage.replace(/_/g, ' ') : 'In Progress'}</span></div>
      </div>
      <Button variant="primary" block style={{ marginTop: 16 }} icon={<FileText size={16} />}>Download Certificate</Button>
    </Card>
  );
}
