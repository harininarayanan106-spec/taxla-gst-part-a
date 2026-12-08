
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Check,
  ArrowLeft,
  ArrowRight,
  Save,
  Sparkles,
  FileText,
} from 'lucide-react';
import { Button, Card, Field, Badge } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import {
  udyamSteps,
  getApplication,
  getCustomer,
} from '../../../data/mockData';
import { RecordFallback } from '../../../components/feedback/RecordFallback';
import { useDatabaseSync } from '../../../hooks/useDatabaseSync';

export function RequirementsWizard() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  // Re-render when data loads, so a full page reload doesn't show "not found" too early.
  const { sync, retry } = useDatabaseSync();
  // Application IDs are backend UUIDs; use the route param as-is.
  const app = applicationId ? getApplication(applicationId) : undefined;

  if (!app) {
    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <Link
            to="/applications"
            style={{ fontSize: 13, color: 'var(--orange-deep)' }}
          >
            ← Back to Applications
          </Link>
        </div>

        <RecordFallback
          loaded={sync !== null}
          error={sync?.applicationsError}
          noun="application"
          onRetry={retry}
          notFound={
            <EmptyState
              icon={<FileText size={48} />}
              title="Application Not Found"
              description="The requested statutory application could not be found."
              action={
                <Button
                  variant="primary"
                  onClick={() => navigate('/applications')}
                >
                  Back to Applications
                </Button>
              }
            />
          }
        />
      </div>
    );
  }

  const customer = getCustomer(app.customerId);
  const isReview = step === udyamSteps.length - 1;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <Link
          to={`/applications/${app.id}`}
          style={{
            fontSize: 13,
            color: 'var(--orange-deep)',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          ← Back to {app.ref}
        </Link>

        <Link
          to={`/applications/${app.id}/auto-fill-review`}
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--orange-deep)',
          }}
        >
          View Dedicated Auto-Fill Review Table →
        </Link>
      </div>

      {app.extractedFieldsCount !== undefined &&
        app.extractedFieldsCount > 0 && (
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
              <Sparkles
                size={18}
                style={{ color: 'var(--orange-deep)' }}
              />
              <div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--orange-deep)',
                  }}
                >
                  Information extracted from customer documents.
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: 'var(--text-secondary)',
                  }}
                >
                  {app.extractedFieldsCount} fields pre-populated into this
                  statutory requirement form.
                </div>
              </div>
            </div>

            <Badge variant="orange" size="sm">
              Document Intelligence Active
            </Badge>
          </div>
        )}

      {/* Stepper Navigation */}
      <div
        style={{
          display: 'flex',
          gap: 4,
          marginBottom: 20,
          overflowX: 'auto',
          paddingBottom: 4,
        }}
      >
        {udyamSteps.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setStep(i)}
            style={{
              padding: '8px 12px',
              border: `1px solid ${
                step === i ? 'var(--orange)' : 'var(--border)'
              }`,
              borderRadius: 'var(--radius-md)',
              background:
                step === i ? 'var(--orange-tint)' : 'var(--white)',
              color:
                step === i
                  ? 'var(--orange-deep)'
                  : 'var(--text-secondary)',
              fontSize: 12,
              fontWeight: step === i ? 600 : 400,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                background:
                  step === i ? 'var(--orange)' : 'var(--surface-3)',
                color:
                  step === i ? 'var(--white)' : 'var(--text-muted)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              {i + 1}
            </span>
            {s.label}
          </button>
        ))}
      </div>

      {/* Step Form Container */}
      <Card>
        <div
          style={{
            marginBottom: 20,
            borderBottom: '1px solid var(--border)',
            paddingBottom: 12,
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>
            {udyamSteps[step].label}
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {udyamSteps[step].description}
          </p>
        </div>

        {step === 0 && <BusinessForm />}
        {step === 1 && <PersonForm />}
        {step === 2 && <ContactForm />}
        {step === 3 && <AddressForm />}
        {step === 4 && <BankForm appId={app.id} />}
        {step === 5 && <ActivityForm />}
        {step === 6 && <EnterpriseForm />}
        {step === 7 && <DeclarationsForm />}
        {step === 8 && <ReviewForm app={app} customer={customer} />}

        {/* Wizard Footer Controls */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 28,
            paddingTop: 16,
            borderTop: '1px solid var(--border)',
          }}
        >
          <Button
            variant="secondary"
            onClick={() => step > 0 && setStep(step - 1)}
            disabled={step === 0}
            icon={<ArrowLeft size={16} />}
          >
            Previous
          </Button>

          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="ghost" icon={<Save size={16} />}>
              Save Draft
            </Button>

            {isReview ? (
              <Button
                variant="primary"
                onClick={() => navigate(`/applications/${app.id}`)}
              >
                Confirm & Complete Form
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={() => setStep(step + 1)}
              >
                Next Step <ArrowRight size={16} />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

function BusinessForm() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 16,
      }}
    >
      <Field label="Enterprise name" required>
        <input className="input" placeholder="e.g. Acme Industries" />
      </Field>

      <Field label="Enterprise type" required>
        <select className="select">
          <option value="Proprietorship">Proprietorship</option>
          <option value="Partnership">Partnership</option>
          <option value="LLP">LLP</option>
          <option value="Private Limited">Private Limited</option>
        </select>
      </Field>

      <Field label="Official email" required>
        <input
          className="input"
          type="email"
          placeholder="contact@example.in"
        />
      </Field>

      <Field label="Enterprise PAN" required>
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="e.g. ABCDE1234F"
        />
      </Field>
    </div>
  );
}

function PersonForm() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 16,
      }}
    >
      <Field label="Authorised Partner / Signatory Name" required>
        <input className="input" placeholder="Full legal name" />
      </Field>

      <Field label="Gender" required>
        <select className="select">
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>
      </Field>

      <Field
        label="Aadhaar number (masked)"
        required
        helper="Masked per UIDAI compliance"
      >
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="XXXX-XXXX-XXXX"
        />
      </Field>

      <Field label="Signatory PAN" required>
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="e.g. ABCDE1234F"
        />
      </Field>
    </div>
  );
}

function ContactForm() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 16,
      }}
    >
      <Field label="Mobile number (WhatsApp Active)" required>
        <input className="input" placeholder="+91 …" />
      </Field>

      <Field label="Email ID" required>
        <input
          className="input"
          type="email"
          placeholder="email@example.in"
        />
      </Field>
    </div>
  );
}

function AddressForm() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 16,
      }}
    >
      <div style={{ gridColumn: '1 / -1' }}>
        <Field label="Premises / Plant Address" required>
          <input
            className="input"
            placeholder="Shop / Unit / Building / Street"
          />
        </Field>
      </div>

      <Field label="City" required>
        <input className="input" placeholder="City" />
      </Field>

      <Field label="State" required>
        <select className="select">
          <option>Maharashtra</option>
          <option>Gujarat</option>
          <option>Karnataka</option>
          <option>Delhi</option>
          <option>Tamil Nadu</option>
        </select>
      </Field>

      <Field label="PIN Code" required>
        <input className="input" placeholder="PIN Code" />
      </Field>
    </div>
  );
}

function BankForm({ appId }: { appId: string }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 16,
      }}
    >
      <Field label="Bank Account Number" required>
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="Account number"
        />
      </Field>

      <Field label="IFSC Code" required>
        <input
          className="input"
          style={{ fontFamily: 'var(--mono)' }}
          placeholder="IFSC Code"
        />
      </Field>

      <Field label="Bank Name">
        <input className="input" placeholder="Bank Name" />
      </Field>

      <Field label="Branch">
        <input className="input" placeholder="Branch Name" />
      </Field>
    </div>
  );
}

function ActivityForm() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 16,
      }}
    >
      <div style={{ gridColumn: '1 / -1' }}>
        <Field label="NIC 2-Digit Main Activity Code" required>
          <select className="select">
            <option value="62">
              62 — Computer programming, consultancy and related services
            </option>
            <option value="28">
              28 — Manufacture of structural metal products
            </option>
            <option value="47">47 — Retail trade</option>
            <option value="46">46 — Wholesale trade</option>
          </select>
        </Field>
      </div>

      <Field label="Activity Type" required>
        <select className="select">
          <option>Service</option>
          <option>Manufacturing</option>
        </select>
      </Field>
    </div>
  );
}

function EnterpriseForm() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 16,
      }}
    >
      <Field label="Total Investment in Plant & Machinery (₹)" required>
        <input className="input" placeholder="e.g. 2500000" />
      </Field>

      <Field label="Previous Year Turnover (₹)" required>
        <input className="input" placeholder="e.g. 5000000" />
      </Field>

      <Field label="Number of Employees" required>
        <input className="input" placeholder="e.g. 10" />
      </Field>
    </div>
  );
}

function DeclarationsForm() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      {[
        'I declare that the information provided is true and correct to the best of my knowledge.',
        'I confirm that this enterprise has not previously registered under Udyam or UAM.',
        'I consent to the statutory processing of this data for MSME Registration purposes.',
      ].map((declaration, index) => (
        <label
          key={index}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            className="checkbox"
            style={{ marginTop: 2 }}
          />
          <span>{declaration}</span>
        </label>
      ))}
    </div>
  );
}

function ReviewForm({
  app,
  customer,
}: {
  app: any;
  customer: any;
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <div
        style={{
          padding: 14,
          background: 'var(--surface-1)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)',
        }}
      >
        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
          Ready for Validation & Review
        </h4>

        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          Application {app.ref} for {customer.name}. Confirm to advance the
          requirement stage.
        </div>
      </div>
    </div>
  );
}
