import { PageHeader, Badge, TableContainer, EmptyState } from '../../../components/ui';
import { activityEvents } from '../../../data/mockData';

export function AuditLogs() {
  return (
    <div>
      <PageHeader
        title="Audit Logs"
        subtitle="Chronological record of significant system and user actions."
        breadcrumbs={[{ label: 'Administration' }, { label: 'Audit Logs' }]}
      />

      {activityEvents.length === 0 ? (
        <EmptyState
          title="No Audit Logs Recorded"
          description="System and employee activity records will appear here as actions are performed in the platform."
        />
      ) : (
        <TableContainer>
          <table className="table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Target Record</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {activityEvents.map((e) => (
                <tr key={e.id}>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{e.time}</td>
                  <td>{e.actor}</td>
                  <td style={{ fontSize: 12, fontFamily: 'var(--mono)' }}>{e.action}</td>
                  <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{e.appId || 'System'}</td>
                  <td>
                    <Badge variant="success" size="sm">
                      {e.detail || 'Success'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}
    </div>
  );
}
