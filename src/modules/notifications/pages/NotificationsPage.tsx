import { Card, PageHeader, Button } from '../../../components/ui';
import { notifications } from '../../../data/mockData';

export function NotificationsPage() {
  return (
    <div>
      <PageHeader title="Notifications" subtitle="All notifications and alerts." breadcrumbs={[{ label: 'Notifications' }]} actions={<Button variant="secondary">Mark all as read</Button>} />
      <Card pad={false}>
        {notifications.length === 0 ? (
          <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
              No notifications
            </div>
            <div style={{ fontSize: 13 }}>
              You have no unread notifications or operational alerts at this time.
            </div>
          </div>
        ) : (
          notifications.map(n => (
            <div key={n.id} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, background: !n.read ? 'var(--orange-tint)' : 'transparent' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: !n.read ? 'var(--orange)' : 'var(--text-muted)', marginTop: 6, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{n.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{n.description}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{n.time} · {n.category}</div>
              </div>
              {!n.read && <Button variant="ghost" size="sm">Mark read</Button>}
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
