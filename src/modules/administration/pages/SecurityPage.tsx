import { Card, PageHeader, Badge } from '../../../components/ui';

export function SecurityPage() {
  const sections = [
    { label: 'Two-factor authentication', status: 'Enabled', desc: 'Required for all administrative accounts.' },
    { label: 'Session timeout', status: '30 minutes', desc: 'Automatic logout after inactivity.' },
    { label: 'Password policy', status: 'Enforced', desc: 'Minimum 12 characters, mixed case, special character.' },
    { label: 'Sensitive data masking', status: 'Active', desc: 'Aadhaar and PAN numbers are masked in directory views.' },
    { label: 'Document retention', status: '7 years', desc: 'Documents retained per statutory requirements.' },
    { label: 'Export permissions', status: 'Admin only', desc: 'Data exports restricted to authorised roles.' },
  ];
  return (
    <div>
      <PageHeader title="Security & Retention" subtitle="Data handling policies and security settings." breadcrumbs={[{ label: 'Administration' }, { label: 'Security' }]} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sections.map(s => (
          <Card key={s.label} pad>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <h3 style={{ fontSize: 14 }}>{s.label}</h3>
              <Badge variant="success" size="sm">{s.status}</Badge>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
