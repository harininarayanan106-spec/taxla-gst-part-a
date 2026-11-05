import { PageHeader, Badge, TableContainer } from '../../../components/ui';

const auditEvents = [
  { time: '2026-10-28 14:15', actor: 'Ananya Iyer', action: 'APPROVE_APPLICATION', record: 'TX-2026-0142', result: 'Success' },
  { time: '2026-10-28 13:00', actor: 'System', action: 'VALIDATION_RUN', record: 'TX-2026-0155', result: 'Success' },
  { time: '2026-10-28 10:30', actor: 'Priya Sharma', action: 'CREATE_APPLICATION', record: 'TX-2026-0155', result: 'Success' },
  { time: '2026-10-28 08:20', actor: 'System', action: 'WORKFLOW_START', record: 'WR-2026-0089', result: 'Success' },
  { time: '2026-10-27 18:00', actor: 'System', action: 'WORKFLOW_FAILURE', record: 'WR-2026-0083', result: 'Failure' },
  { time: '2026-10-27 16:00', actor: 'Rahul Verma', action: 'ASSIGN_EMPLOYEE', record: 'TX-2026-0158', result: 'Success' },
];

export function AuditLogs() {
  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Chronological record of significant system and user actions." breadcrumbs={[{ label: 'Administration' }, { label: 'Audit Logs' }]} />
      <TableContainer>
        <table className="table">
          <thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Record</th><th>Result</th></tr></thead>
          <tbody>
            {auditEvents.map((e, i) => (
              <tr key={i}>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{e.time}</td>
                <td>{e.actor}</td>
                <td style={{ fontSize: 12, fontFamily: 'var(--mono)' }}>{e.action}</td>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{e.record}</td>
                <td><Badge variant={e.result === 'Success' ? 'success' : 'error'} size="sm">{e.result}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
