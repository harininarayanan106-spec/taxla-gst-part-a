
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
  Clock,
  UserX,
  AlertCircle,
  WifiOff,
} from 'lucide-react';

import { Button } from '../../../components/ui';
import { BrandLogo, LOGO_SQUARE } from '../../../components/BrandLogo';
import { useAuthContext } from '@/context/AuthContext';
import { TaxlaApiError } from '@/services/api';
import type { UserRole } from '../types/auth.types';

type LoginFeedbackType =
  | 'pending'
  | 'deactivated'
  | 'invalid'
  | 'network'
  | 'error';

interface LoginFeedback {
  type: LoginFeedbackType;
  title: string;
  message: string;
}

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuthContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<LoginFeedback | null>(null);

  // Role-based navigation
  const navigateByRole = (role: UserRole) => {
    // Return to the page that triggered the login (set by apiClient on a 401).
    // Only same-app paths are honoured, never "//host" or absolute URLs.
    const next = new URLSearchParams(window.location.search).get('next');
    if (next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/login')) {
      navigate(next, { replace: true });
      return;
    }
    switch (role) {
      case 'Admin':
        navigate('/dashboard', { replace: true });
        break;

      case 'Operational Lead':
        navigate('/dashboard', { replace: true });
        break;

      case 'Reviewer':
        navigate('/dashboard', { replace: true });
        break;

      case 'Associate':
        navigate('/dashboard', { replace: true });
        break;

      default: {
        const unsupportedRole: never = role;
        console.error('Unsupported role:', unsupportedRole);

        setFeedback({
          type: 'error',
          title: 'Access Denied',
          message:
            'Your account has an unsupported role. Please contact your administrator.',
        });
      }
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (loading) return;

    setFeedback(null);

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setFeedback({
        type: 'error',
        title: 'Missing Information',
        message: 'Please enter your email and password.',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await login({
        email: normalizedEmail,
        password,
      });

      navigateByRole(response.user.role);
    } catch (err: unknown) {
      const apiError = err instanceof TaxlaApiError ? err : null;
      const statusCode = apiError?.statusCode;
      const normalizedMessage = (apiError?.message || '').toLowerCase();

      const serverMessage =
        apiError?.message ||
        (err instanceof Error ? err.message : '');

      const errorCode = apiError?.code?.toUpperCase() || '';

      // 1. Pending admin approval
      if (
        errorCode === 'ACCOUNT_PENDING' ||
        normalizedMessage.includes('pending') ||
        normalizedMessage.includes('approval') ||
        normalizedMessage.includes('not approved')
      ) {
        setFeedback({
          type: 'pending',
          title: 'Waiting for Admin Approval',
          message:
            'Your registration has been submitted successfully. Your account is waiting for administrator approval. You will be able to sign in once your account has been approved.',
        });
      }

      // 2. Deactivated account
      else if (
        errorCode === 'ACCOUNT_DEACTIVATED' ||
        normalizedMessage.includes('deactivated') ||
        normalizedMessage.includes('deactivate') ||
        normalizedMessage.includes('inactive') ||
        normalizedMessage.includes('disabled')
      ) {
        setFeedback({
          type: 'deactivated',
          title: 'Account Deactivated',
          message:
            'Your account has been deactivated by the administrator. Please contact your administrator for assistance.',
        });
      }

      // 3. Incorrect email or password
      else if (
        errorCode === 'INVALID_CREDENTIALS' ||
        statusCode === 401 ||
        normalizedMessage.includes('invalid email') ||
        normalizedMessage.includes('invalid password') ||
        normalizedMessage.includes('incorrect password') ||
        normalizedMessage.includes('invalid credentials') ||
        normalizedMessage.includes('incorrect email') ||
        normalizedMessage.includes('wrong password')
      ) {
        setFeedback({
          type: 'invalid',
          title: 'Incorrect Email or Password',
          message:
            'The email address or password you entered is incorrect. Please check your credentials and try again.',
        });
      }

      // 4. Network/connection failures
      else if (
        statusCode === 0 ||
        errorCode === 'NETWORK_ERROR' ||
        errorCode === 'ERR_NETWORK' ||
        errorCode === 'ECONNABORTED' ||
        normalizedMessage.includes('network error') ||
        normalizedMessage.includes('failed to fetch') ||
        normalizedMessage.includes('network request failed') ||
        normalizedMessage.includes('network is unreachable')
      ) {
        setFeedback({
          type: 'network',
          title: 'Unable to Connect',
          message:
            'Unable to reach the server. Please check your internet connection or try again later.',
        });
      }

      // 5. Other errors
      else {
        setFeedback({
          type: 'error',
          title: 'Sign In Failed',
          message:
            statusCode && statusCode >= 500
              ? 'Something went wrong on the server. Please try again later.'
              : serverMessage || 'Unable to sign in. Please try again.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const clearFeedback = () => {
    setFeedback(null);
  };

  const getFeedbackStyles = () => {
    switch (feedback?.type) {
      case 'pending':
        return {
          background: '#FFF7ED',
          border: '1px solid #FED7AA',
          color: '#9A3412',
          icon: <Clock size={18} />,
        };

      case 'deactivated':
        return {
          background: '#FEF2F2',
          border: '1px solid #FECACA',
          color: '#991B1B',
          icon: <UserX size={18} />,
        };

      case 'invalid':
        return {
          background: 'var(--error-bg)',
          border: '1px solid var(--error-border)',
          color: 'var(--error)',
          icon: <AlertCircle size={18} />,
        };

      case 'network':
        return {
          background: '#FFF7ED',
          border: '1px solid #FED7AA',
          color: '#9A3412',
          icon: <WifiOff size={18} />,
        };

      default:
        return {
          background: 'var(--error-bg)',
          border: '1px solid var(--error-border)',
          color: 'var(--error)',
          icon: <AlertCircle size={18} />,
        };
    }
  };

  const feedbackStyles = getFeedbackStyles();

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
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={14} style={{ color: '#F77E0D' }} />
              <span>Unified WhatsApp-to-CRM Statutory Ingestion</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={14} style={{ color: '#F77E0D' }} />
              <span>AI Document Intelligence & Optical Extraction</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={14} style={{ color: '#F77E0D' }} />
              <span>Zero-Loss Automated Reconciliation & Auditing</span>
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
          <ShieldCheck size={14} style={{ color: '#F77E0D' }} />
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
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFeedback();
                  }}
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
                <label style={{ fontSize: 13, fontWeight: 500 }}>
                  Password
                </label>

                <Link
                  to="/change-password"
                  state={{ email: email.trim().toLowerCase() }}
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
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFeedback();
                  }}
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
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Login feedback */}
            {feedback && (
              <div
                role="alert"
                aria-live="polite"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                  padding: '12px 14px',
                  background: feedbackStyles.background,
                  border: feedbackStyles.border,
                  borderRadius: 'var(--radius-md)',
                  fontSize: 13,
                  color: feedbackStyles.color,
                  lineHeight: 1.6,
                }}
              >
                <div style={{ flexShrink: 0, marginTop: 2 }}>
                  {feedbackStyles.icon}
                </div>

                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      marginBottom: 4,
                    }}
                  >
                    {feedback.title}
                  </div>

                  <div>{feedback.message}</div>
                </div>
              </div>
            )}

            {/* Login button */}
            <Button
              type="submit"
              variant="primary"
              block
              disabled={loading}
              icon={loading ? undefined : <ArrowRight size={16} />}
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
