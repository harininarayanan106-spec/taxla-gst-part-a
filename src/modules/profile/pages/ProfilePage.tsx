
import { useNavigate } from 'react-router-dom';

import {
  Card,
  PageHeader,
  Badge,
  Button,
  Field,
  Avatar,
} from '../../../components/ui';

import { useAuthContext } from '@/context/AuthContext';

export function ProfilePage() {
  const { user } = useAuthContext();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleChangePassword = () => {
    navigate('/change-password', {
      state: {
        email: user.email,
      },
    });
  };

  return (
    <div>
      <PageHeader
        title="My Profile"
        subtitle="Personal work identity and preferences."
        breadcrumbs={[{ label: 'Profile' }]}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 24,
          maxWidth: 800,
        }}
      >
        <Card>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 24,
            }}
          >
            <Avatar initials={initials || 'U'} size={64} />

            <div>
              <div style={{ fontSize: 18, fontWeight: 600 }}>
                {user.fullName}
              </div>

              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {user.role}
              </div>

              <Badge variant="success" size="sm">
                Authenticated
              </Badge>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <Field label="Full name">
              <input
                className="input"
                defaultValue={user.fullName}
              />
            </Field>

            <Field label="Work email">
              <input
                className="input"
                defaultValue={user.email}
                disabled
              />
            </Field>

            <Field label="Role">
              <input
                className="input"
                defaultValue={user.role}
                disabled
              />
            </Field>
          </div>

          <div style={{ marginTop: 24 }}>
            <Button variant="primary">
              Save Changes
            </Button>
          </div>
        </Card>

        <Card>
          <h3 style={{ fontSize: 14, marginBottom: 16 }}>
            Notification Preferences
          </h3>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {[
              'Review required',
              'Workflow checkpoints',
              'Payment received',
              'New WhatsApp enquiry',
              'Task assigned',
            ].map(p => (
              <label
                key={p}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 13,
                }}
              >
                <input
                  type="checkbox"
                  className="checkbox"
                  defaultChecked
                />
                {p}
              </label>
            ))}
          </div>

          <div
            style={{
              marginTop: 24,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
            }}
          >
            <h4 style={{ fontSize: 13, marginBottom: 8 }}>
              Password
            </h4>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleChangePassword}
            >
              Change Password
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
