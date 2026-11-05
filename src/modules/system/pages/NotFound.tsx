import { LinkButton, Card } from '../../../components/ui';

export function NotFound() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <Card style={{ textAlign: 'center', maxWidth: 400 }}>
        <h1 style={{ fontSize: 48, fontWeight: 600, color: 'var(--text-muted)' }}>404</h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 24 }}>The page you're looking for doesn't exist or has moved.</p>
        <LinkButton to="/dashboard" variant="primary">Back to Dashboard</LinkButton>
      </Card>
    </div>
  );
}
