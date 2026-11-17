
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import { Button } from '../../../components/ui';
import { BrandLogo } from '../../../components/BrandLogo';
import { authService } from '../services/auth.service';

interface LocationState {
  email?: string;
}

export function ChangePassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as LocationState | null;
  const initialEmail = locationState?.email ?? '';

  const [email, setEmail] = useState(initialEmail);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    if (!oldPassword) {
      setError('Please enter your current password.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Your new password must contain at least 8 characters.');
      return;
    }

    if (newPassword === oldPassword) {
      setError('Your new password must be different from your current password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    try {
      setLoading(true);

      const response = await authService.changePassword({
        email: normalizedEmail,
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      setSuccess(response.message || 'Password updated successfully.');

      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Redirect to login after showing the success message.
      window.setTimeout(() => {
        navigate('/login', {
          replace: true,
          state: {
            email: normalizedEmail,
            message: 'Password updated successfully. Please log in with your new password.',
          },
        });
      }, 1500);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update your password. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: 46,
    padding: '0 44px 0 42px',
    border: '1px solid var(--border, #e5e7eb)',
    borderRadius: 8,
    outline: 'none',
    background: 'var(--input-bg, #ffffff)',
    color: 'var(--text-primary, #111827)',
    fontSize: 14,
    boxSizing: 'border-box',
  };

  const renderPasswordField = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    visible: boolean,
    toggleVisibility: () => void,
    placeholder: string,
    name: string,
  ) => (
    <div style={{ marginBottom: 18 }}>
      <label
        htmlFor={name}
        style={{
          display: 'block',
          marginBottom: 8,
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--text-primary, #111827)',
        }}
      >
        {label}
      </label>

      <div style={{ position: 'relative' }}>
        <Lock
          size={17}
          style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: '#94a3b8',
          }}
        />

        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="current-password"
          required
          style={inputStyle}
        />

        <button
          type="button"
          onClick={toggleVisibility}
          aria-label={visible ? 'Hide password' : 'Show password'}
          style={{
            position: 'absolute',
            right: 12,
            top: '50%',
            transform: 'translateY(-50%)',
            border: 'none',
            background: 'transparent',
            color: '#94a3b8',
            cursor: 'pointer',
            padding: 4,
          }}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'var(--page-bg, #f7f6f2)',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          padding: 36,
          background: 'var(--card-bg, #ffffff)',
          border: '1px solid var(--border, #e5e7eb)',
          borderRadius: 16,
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.06)',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ marginBottom: 28 }}>
          <BrandLogo />

          <div style={{ marginTop: 30, marginBottom: 24 }}>
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                color: 'var(--text-muted, #64748b)',
                textDecoration: 'none',
                fontSize: 13,
                marginBottom: 22,
              }}
            >
              <ArrowLeft size={16} />
              Back to login
            </Link>

            <h1
              style={{
                margin: '0 0 8px',
                fontSize: 25,
                fontWeight: 700,
                color: 'var(--text-primary, #111827)',
              }}
            >
              Change Password
            </h1>

            <p
              style={{
                margin: 0,
                fontSize: 14,
                lineHeight: 1.6,
                color: 'var(--text-muted, #64748b)',
              }}
            >
              Enter your current password and choose a new password for your account.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 9,
              padding: '12px 14px',
              marginBottom: 20,
              borderRadius: 8,
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#b91c1c',
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 9,
              padding: '12px 14px',
              marginBottom: 20,
              borderRadius: 8,
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              color: '#15803d',
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 18 }}>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                marginBottom: 8,
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--text-primary, #111827)',
              }}
            >
              Registered Email Address
            </label>

            <div style={{ position: 'relative' }}>
              <Mail
                size={17}
                style={{
                  position: 'absolute',
                  left: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#94a3b8',
                }}
              />

              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your registered email"
                autoComplete="email"
                required
                style={{
                  ...inputStyle,
                  paddingLeft: 42,
                }}
              />
            </div>
          </div>

          {renderPasswordField(
            'Current Password',
            oldPassword,
            setOldPassword,
            showOldPassword,
            () => setShowOldPassword((previous) => !previous),
            'Enter your current password',
            'old-password',
          )}

          {renderPasswordField(
            'New Password',
            newPassword,
            setNewPassword,
            showNewPassword,
            () => setShowNewPassword((previous) => !previous),
            'Enter your new password',
            'new-password',
          )}

          {renderPasswordField(
            'Confirm New Password',
            confirmPassword,
            setConfirmPassword,
            showConfirmPassword,
            () => setShowConfirmPassword((previous) => !previous),
            'Re-enter your new password',
            'confirm-password',
          )}

          <p
            style={{
              margin: '-4px 0 20px',
              fontSize: 12,
              color: 'var(--text-muted, #64748b)',
            }}
          >
            Your new password must contain at least 8 characters.
          </p>

          <Button
            type="submit"
            disabled={loading}
            style={{ width: '100%', height: 46 }}
          >
            {loading ? 'Updating Password...' : 'Update Password'}
          </Button>
        </form>

        <p
          style={{
            margin: '22px 0 0',
            textAlign: 'center',
            fontSize: 12,
            color: 'var(--text-muted, #64748b)',
          }}
        >
          Remember your password?{' '}
          <Link
            to="/login"
            style={{
              color: 'var(--orange-deep, #ff6b00)',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
