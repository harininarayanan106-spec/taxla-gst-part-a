import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { Button } from '../../../components/ui';
import { BrandLogo, LOGO_SQUARE } from '../../../components/BrandLogo';
import { TaxlaApiError } from '@/services/api';
import { STATUTORY_REGEX } from '@/constants/regex.constants';
import { authService } from '../services/auth.service';
import './register.css';

type RegistrationFields = 'name' | 'email' | 'phone' | 'password' | 'confirm_password';
type RegistrationValues = Record<RegistrationFields, string>;
type RegistrationErrors = Partial<Record<RegistrationFields, string>>;

const INITIAL_VALUES: RegistrationValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirm_password: '',
};

function validate(values: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();

  if (name.length < 2 || name.length > 255) errors.name = 'Enter your full name (2–255 characters).';
  if (email.length > 255 || !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.phone.trim().length > 50) errors.phone = 'Phone number must be 50 characters or fewer.';
  else if (values.phone.trim() && !STATUTORY_REGEX.PHONE_IN.test(values.phone.trim())) {
    errors.phone = 'Enter a valid Indian phone number.';
  }
  if (values.password.length < 8) errors.password = 'Password must contain at least 8 characters.';
  if (new TextEncoder().encode(values.password).length > 72) {
    errors.password = 'Password must not exceed 72 UTF-8 bytes.';
  }
  if (values.confirm_password.length < 8) {
    errors.confirm_password = 'Confirm your password.';
  } else if (new TextEncoder().encode(values.confirm_password).length > 72) {
    errors.confirm_password = 'Password must not exceed 72 UTF-8 bytes.';
  } else if (values.password !== values.confirm_password) {
    errors.confirm_password = 'Passwords do not match.';
  }

  return errors;
}

function getRequestError(error: unknown): string {
  if (error instanceof Error && error.message === 'Unexpected registration response') {
    return 'The server returned an unexpected response. Please try again.';
  }
  if (!(error instanceof TaxlaApiError)) return 'Unable to create your account. Please try again.';

  if (error.statusCode === 0) return 'Unable to reach the server. Check your connection and try again.';
  if (error.statusCode === 409) return 'An account with this email already exists.';
  if (error.statusCode === 422) return 'Some registration details are invalid. Please review the form.';
  if (error.statusCode === 401 || error.statusCode === 403) {
    return 'You are not authorized to create an account. Please contact support.';
  }
  if (error.statusCode >= 500) return 'The service is temporarily unavailable. Please try again later.';

  return 'Unable to create your account. Please check your details and try again.';
}

export function Register() {
  const navigate = useNavigate();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [requestError, setRequestError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const updateField = (field: RegistrationFields, value: string) => {
    setValues(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
    setRequestError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate(values);
    setErrors(validationErrors);
    setRequestError('');
    if (Object.keys(validationErrors).length) return;

    setSubmitting(true);
    try {
      await authService.register({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        ...(values.phone.trim() ? { phone: values.phone.trim() } : {}),
        password: values.password,
        confirm_password: values.confirm_password,
      });
      setSuccess(true);
      window.setTimeout(() => navigate('/login', { replace: true }), 700);
    } catch (error) {
      setRequestError(getRequestError(error));
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <aside className="register-brand-panel">
        <div>
          <div style={{ marginBottom: 36 }}>
            <BrandLogo variant="horizontal" height={44} />
          </div>

          <div className="register-brand-highlight">
            <div className="register-crest">
              <img src={LOGO_SQUARE} alt="TAXLA Statutory Crest" />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>Statutory Operations Platform</div>
              <div style={{ fontSize: 11, color: '#A3A3A3', marginTop: 2 }}>
                AINCURU Enterprise Operations · Verified Seal
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: 22, fontWeight: 600, lineHeight: 1.35, marginBottom: 12, color: '#FFFFFF' }}>
            Create your account to work with confidence.
          </h2>
          <p style={{ fontSize: 13, color: '#A3A3A3', lineHeight: 1.6, marginBottom: 20 }}>
            Access secure statutory workflows, document intelligence, and operational tools in one place.
          </p>

          <div className="register-highlights">
            <div><CheckCircle2 size={14} /><span>Secure access to statutory operations</span></div>
            <div><CheckCircle2 size={14} /><span>AI document intelligence and extraction</span></div>
            <div><CheckCircle2 size={14} /><span>Audit-grade history and approvals</span></div>
          </div>
        </div>

        <div className="register-brand-footer">
          <ShieldCheck size={14} />
          <span>SOC 2 aligned · Audit-grade history · Role-based access</span>
        </div>
      </aside>

      <main className="register-main">
        <div className="register-form-wrap">
          <header style={{ marginBottom: 24 }}>
            <div style={{ marginBottom: 16 }}>
              <BrandLogo variant="square" height={36} />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 600 }}>Create your account</h1>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 6 }}>
              Enter your details to get started with TAXLA.
            </p>
          </header>

          <form onSubmit={handleSubmit} noValidate className="register-form">
            <div className="register-field">
              <label htmlFor="register-name">Full name</label>
              <div className="register-input-wrap">
                <UserRound size={16} aria-hidden="true" />
                <input
                  id="register-name"
                  className="input"
                  autoComplete="name"
                  value={values.name}
                  onChange={event => updateField('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'register-name-error' : undefined}
                  placeholder="Your full name"
                />
              </div>
              {errors.name && <p className="register-field-error" id="register-name-error">{errors.name}</p>}
            </div>

            <div className="register-field">
              <label htmlFor="register-email">Email address</label>
              <div className="register-input-wrap">
                <Mail size={16} aria-hidden="true" />
                <input
                  id="register-email"
                  className="input"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={event => updateField('email', event.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'register-email-error' : undefined}
                  placeholder="you@company.in"
                />
              </div>
              {errors.email && <p className="register-field-error" id="register-email-error">{errors.email}</p>}
            </div>

            <div className="register-field register-field-full">
              <label htmlFor="register-phone">Phone number <span>(optional)</span></label>
              <div className="register-input-wrap">
                <Phone size={16} aria-hidden="true" />
                <input
                  id="register-phone"
                  className="input"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={event => updateField('phone', event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'register-phone-error' : undefined}
                  placeholder="9876543210"
                />
              </div>
              {errors.phone && <p className="register-field-error" id="register-phone-error">{errors.phone}</p>}
            </div>

            <div className="register-field">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                className="input"
                type="password"
                autoComplete="new-password"
                value={values.password}
                onChange={event => updateField('password', event.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'register-password-error' : undefined}
                placeholder="At least 8 characters"
              />
              {errors.password && <p className="register-field-error" id="register-password-error">{errors.password}</p>}
            </div>

            <div className="register-field">
              <label htmlFor="register-confirm-password">Confirm password</label>
              <input
                id="register-confirm-password"
                className="input"
                type="password"
                autoComplete="new-password"
                value={values.confirm_password}
                onChange={event => updateField('confirm_password', event.target.value)}
                aria-invalid={Boolean(errors.confirm_password)}
                aria-describedby={errors.confirm_password ? 'register-confirm-password-error' : undefined}
                placeholder="Re-enter your password"
              />
              {errors.confirm_password && (
                <p className="register-field-error" id="register-confirm-password-error">{errors.confirm_password}</p>
              )}
            </div>

            {requestError && <div className="register-alert" role="alert">{requestError}</div>}
            {success && <div className="register-success" role="status">Account created successfully. Redirecting to sign in…</div>}

            <Button
              type="submit"
              variant="primary"
              block
              disabled={submitting || success}
              icon={submitting ? undefined : <ArrowRight size={16} />}
            >
              {submitting ? 'Creating account…' : 'Create Account'}
            </Button>
          </form>

          <p className="register-signin-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
