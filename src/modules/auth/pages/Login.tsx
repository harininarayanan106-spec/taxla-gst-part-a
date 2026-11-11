
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

import { Button } from '../../../components/ui';
import { BrandLogo, LOGO_SQUARE } from '../../../components/BrandLogo';

export function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setError('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://localhost:8000/api/v1/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: normalizedEmail,
            password: password,
          }),
        }
      );

      const data = await response.json();

      // Handle unsuccessful authentication.
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            'Invalid email or password. Please try again.'
          );
        }

        if (response.status === 403) {
          throw new Error(
            'Your account does not have permission to sign in.'
          );
        }

        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to sign in. Please try again.'
        );
      }

      // Validate the authentication response.
      if (
        !data ||
        typeof data.token !== 'string' ||
        !data.token.trim() ||
        !data.user ||
        data.user.is_active !== true
      ) {
        throw new Error(
          'Invalid authentication response from server.'
        );
      }

      // Store token and authenticated user.
      localStorage.setItem(
        'taxla_auth_token',
        data.token
      );

      localStorage.setItem(
        'taxla_user',
        JSON.stringify(data.user)
      );

      // Navigate only after successful authentication.
      navigate('/dashboard', { replace: true });

    } catch (err) {
      console.error('Login error:', err);

      // Remove any stale authentication data after failure.
      localStorage.removeItem('taxla_auth_token');
      localStorage.removeItem('taxla_user');

      if (err instanceof TypeError) {
        setError(
          'Unable to reach the server. Check your connection and try again.'
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to sign in. Please try again.'
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: 'var(--white)',
      }}
    >
      {/* Left brand panel */}
      <div
        style={{
          flex: '0 0 440px',
          background:
            'linear-gradient(145deg, #0A0A0A 0%, #171717 60%, #1F1914 100%)',
          color: '#FFFFFF',
          borderRight: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 38px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div>
          {/* Brand Horizontal Logo */}
          <div style={{ marginBottom: 36 }}>
            <BrandLogo variant="horizontal" height={44} />
          </div>

          {/* Authentic Crest Highlight */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '16px 18px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12,
              marginBottom: 32,
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 10,
                overflow: 'hidden',
                backgroundColor: '#000000',
                border: '1.5px solid #F77E0D',
                boxShadow: '0 2px 8px rgba(247,126,13,0.25)',
                flexShrink: 0,
              }}
            >
              <img
                src={LOGO_SQUARE}
                alt="TAXLA Statutory Crest"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>

            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#FFFFFF',
                }}
              >
                Statutory Operations Platform
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: '#A3A3A3',
                  marginTop: 2,
                }}
              >
                AINCURU Enterprise Operations · Verified Seal
              </div>
            </div>
          </div>

          <h2
            style={{
              fontSize: 22,
              fontWeight: 600,
              lineHeight: 1.35,
              marginBottom: 12,
              color: '#FFFFFF',
            }}
          >
            Manage statutory workflows with precision and control.
          </h2>

          <p
            style={{
              fontSize: 13,
              color: '#A3A3A3',
              lineHeight: 1.6,
              marginBottom: 20,
            }}
          >
            TAXLA coordinates customer WhatsApp enquiries,
            intelligent document extraction, multi-stage approvals,
            and certified statutory outcomes.
          </p>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              fontSize: 12,
              color: '#D4D4D4',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2
                size={14}
                style={{ color: '#F77E0D' }}
              />
              <span>
                Unified WhatsApp-to-CRM Statutory Ingestion
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2
                size={14}
                style={{ color: '#F77E0D' }}
              />
              <span>
                AI Document Intelligence & Optical Extraction
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2
                size={14}
                style={{ color: '#F77E0D' }}
              />
              <span>
                Zero-Loss Automated Reconciliation & Auditing
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12,
            color: '#737373',
            paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <ShieldCheck
            size={14}
            style={{ color: '#F77E0D' }}
          />
          <span>
            SOC 2 aligned · Audit-grade history · Role-based access
          </span>
        </div>
      </div>

      {/* Right form */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 40,
        }}
      >
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{ marginBottom: 16 }}>
              <BrandLogo variant="square" height={36} />
            </div>

            <h1 style={{ fontSize: 24, fontWeight: 600 }}>
              Sign in to TAXLA
            </h1>

            <p
              style={{
                fontSize: 14,
                color: 'var(--text-secondary)',
                marginTop: 6,
              }}
            >
              Enter your work credentials to access the operations
              console.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {/* Email */}
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                Work email
              </label>

              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: 10,
                    color: 'var(--text-muted)',
                  }}
                />

                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.in"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}
              >
                <label
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  Password
                </label>

                <Link
                  to="/login"
                  style={{
                    fontSize: 13,
                    color: 'var(--orange-deep)',
                  }}
                >
                  Forgot password?
                </Link>
              </div>

              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: 10,
                    color: 'var(--text-muted)',
                  }}
                />

                <input
                  className="input"
                  style={{
                    paddingLeft: 36,
                    paddingRight: 36,
                  }}
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: 6,
                    background: 'none',
                    border: 'none',
                    padding: 4,
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {showPw ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                style={{
                  padding: '10px 12px',
                  background: 'var(--error-bg)',
                  border: '1px solid var(--error-border)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 13,
                  color: 'var(--error)',
                }}
              >
                {error}
              </div>
            )}

            {/* Login button */}
            <Button
              type="submit"
              variant="primary"
              block
              disabled={loading}
              icon={
                loading ? undefined : <ArrowRight size={16} />
              }
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p
            style={{
              marginTop: 20,
              fontSize: 13,
              color: 'var(--text-secondary)',
              textAlign: 'center',
            }}
          >
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              style={{
                color: 'var(--orange-deep)',
                fontWeight: 600,
              }}
            >
              Create an account
            </Link>
          </p>

          <p
            style={{
              marginTop: 16,
              fontSize: 12,
              color: 'var(--text-muted)',
              textAlign: 'center',
            }}
          >
            By signing in, you agree to the AINCURU acceptable use
            policy and data handling terms.
          </p>
        </div>
      </div>
    </div>
  );
}
