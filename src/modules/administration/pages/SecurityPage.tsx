
import { Card, PageHeader, Badge } from '../../../components/ui';

type SecuritySection = {
  label: string;
  status: string;
  desc: string;
  implemented: boolean;
};

export function SecurityPage() {
  const sections: SecuritySection[] = [
    {
      label: 'Two-factor authentication',
      status: 'Verify implementation',
      desc: 'Two-factor authentication for administrative accounts.',
      implemented: false,
    },
    {
      label: 'Session timeout',
      status: '30 minutes',
      desc: 'Automatic logout after 30 minutes of inactivity.',
      implemented: false,
    },
    {
      label: 'Password policy',
      status: 'Verify implementation',
      desc: 'Minimum 12 characters, uppercase, lowercase and special character.',
      implemented: false,
    },
    {
      label: 'Sensitive data masking',
      status: 'Verify implementation',
      desc: 'Aadhaar and PAN numbers should be masked in directory views and API responses.',
      implemented: false,
    },
    {
      label: 'Document retention',
      status: '7 years',
      desc: 'Document retention according to the organisation’s approved retention policy.',
      implemented: false,
    },
    {
      label: 'Export permissions',
      status: 'Admin only',
      desc: 'Restrict sensitive data exports to authorised administrators.',
      implemented: false,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Security & Retention"
        subtitle="Data handling policies and security settings."
        breadcrumbs={[
          { label: 'Administration' },
          { label: 'Security' },
        ]}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sections.map((section) => (
          <Card key={section.label} pad>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 6,
              }}
            >
              <h3 style={{ fontSize: 14 }}>
                {section.label}
              </h3>

              <Badge
                variant={section.implemented ? 'success' : 'warning'}
                size="sm"
              >
                {section.status}
              </Badge>
            </div>

            <p
              style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                lineHeight: 1.5,
              }}
            >
              {section.desc}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
