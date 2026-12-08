import { useState } from 'react';
import { Card, PageHeader, Button, Field, Badge } from '../../../components/ui';
import { BrandLogo, LOGO_SQUARE, LOGO_HORIZONTAL } from '../../../components/BrandLogo';
import { ShieldCheck, CheckCircle2, Download } from 'lucide-react';

export function OrgSettings() {
  const [name, setName] = useState('AINCURU LLP');
  const [email, setEmail] = useState('ops@aincuru.in');
  const [tz, setTz] = useState('Asia/Kolkata');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <PageHeader
        title="Organisation Settings"
        subtitle="Manage your enterprise organisation profile, timezone, and brand assets."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Settings' }]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 24, maxWidth: 1100 }}>
        {/* Organisation Identity */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Organisation Identity</h3>
            <Badge variant="success" size="sm">
              <ShieldCheck size={12} style={{ marginRight: 4 }} /> Verified Tenant
            </Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Organisation legal name">
              <input className="input" value={name} onChange={e => setName(e.target.value)} />
            </Field>
            <Field label="Contact email">
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} />
            </Field>
            <Field label="Timezone">
              <select className="select" value={tz} onChange={e => setTz(e.target.value)}>
                <option>Asia/Kolkata</option>
                <option>Asia/Dubai</option>
                <option>UTC</option>
              </select>
            </Field>
            <Field label="Notification defaults">
              <select className="select">
                <option>Email + In-app + WhatsApp Notifications</option>
                <option>Email only</option>
                <option>In-app only</option>
              </select>
            </Field>
          </div>
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 10, alignItems: 'center' }}>
            {saved && (
              <span style={{ fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <CheckCircle2 size={14} /> Saved successfully
              </span>
            )}
            <Button variant="primary" onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </Card>

        {/* Brand Assets */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Enterprise Brand Assets</h3>
            <Badge variant="orange" size="sm">Active in TAXLA</Badge>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
            Official AINCURU brand marks configured for the statutory execution platform.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Square Crest Logo */}
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                background: 'var(--surface-1)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>1. Square Crest / Seal Icon</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Dimensions: 562 × 501 px · Format: JPG
                  </div>
                </div>
                <a
                  href={LOGO_SQUARE}
                  download="taxla-crest-square.jpg"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    color: 'var(--orange-deep)',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <Download size={12} /> Asset
                </a>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 10,
                    overflow: 'hidden',
                    backgroundColor: '#000000',
                    border: '1px solid rgba(0,0,0,0.85)',
                    boxShadow: 'var(--shadow-sm)',
                    flexShrink: 0,
                  }}
                >
                  <img src={LOGO_SQUARE} alt="Square Crest" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  Used across: <strong>Collapsed sidebar</strong>, <strong>Browser favicon</strong>, <strong>WhatsApp bot avatars</strong>, and <strong>Statutory verification seals</strong>.
                </div>
              </div>
            </div>

            {/* Horizontal Brand Logo */}
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                background: 'var(--surface-1)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>2. Horizontal Brand Wordmark</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Dimensions: 1024 × 483 px · Format: JPG
                  </div>
                </div>
                <a
                  href={LOGO_HORIZONTAL}
                  download="taxla-horizontal-wordmark.jpg"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    color: 'var(--orange-deep)',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <Download size={12} /> Asset
                </a>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ alignSelf: 'flex-start' }}>
                  <BrandLogo variant="horizontal" height={38} />
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  Used across: <strong>Main navigation sidebar</strong>, <strong>Public customer portal header</strong>, <strong>Login hero screen</strong>, and <strong>Exported certificates</strong>.
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
