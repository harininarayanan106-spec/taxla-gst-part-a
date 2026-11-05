import { useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { Card, Button, Badge, TableContainer } from '../../../../components/ui';
import { automationEventLogs, type AutomationEventLog } from '../../../../data/automationMockData';

export function WhatsAppAutomationHistory() {
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<AutomationEventLog | null>(null);

  const filtered = automationEventLogs.filter(log => {
    const match =
      q === '' ||
      log.customerName.toLowerCase().includes(q.toLowerCase()) ||
      log.appRef.toLowerCase().includes(q.toLowerCase()) ||
      log.stage.toLowerCase().includes(q.toLowerCase());
    const sf = statusFilter === 'all' || log.result === statusFilter;
    return match && sf;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
            <input
              className="input"
              style={{ paddingLeft: 32, width: 260, height: 34 }}
              placeholder="Search conversation, app, customer…"
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: 'auto', height: 34 }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Outcomes</option>
            <option value="success">Success</option>
            <option value="warning">Warning / Conflict</option>
            <option value="failed">Failed Delivery</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Showing {filtered.length} automation events</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />}>
            Refresh Log
          </Button>
        </div>
      </div>

      {/* Main Table */}
      <TableContainer>
        <table className="table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Customer</th>
              <th>Service</th>
              <th>Application Ref</th>
              <th>Automation Stage</th>
              <th>Actor</th>
              <th>Outcome</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(log => (
              <tr
                key={log.id}
                className="clickable"
                onClick={() => setSelectedLog(log)}
                style={{ background: selectedLog?.id === log.id ? 'var(--orange-tint)' : undefined }}
              >
                <td style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'var(--mono)' }}>{log.time}</td>
                <td>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{log.customerName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{log.conversationRef}</div>
                </td>
                <td style={{ fontSize: 12 }}>{log.service}</td>
                <td>
                  <code style={{ fontSize: 12, padding: '2px 6px', background: 'var(--surface-2)', borderRadius: 4, fontFamily: 'var(--mono)' }}>
                    {log.appRef}
                  </code>
                </td>
                <td>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{log.stage}</span>
                </td>
                <td>
                  <Badge variant="neutral" size="sm">
                    {log.actor}
                  </Badge>
                </td>
                <td>
                  <Badge
                    variant={log.result === 'success' ? 'success' : log.result === 'warning' ? 'warning' : 'error'}
                    size="sm"
                  >
                    {log.result}
                  </Badge>
                </td>
                <td>
                  <Button variant="ghost" size="sm">
                    Inspect
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableContainer>

      {/* Detail Inspector Drawer / Modal */}
      {selectedLog && (
        <Card style={{ borderLeft: '3px solid var(--orange)', background: 'var(--surface-1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--orange-deep)', textTransform: 'uppercase' }}>
                Event Inspection: {selectedLog.id}
              </div>
              <h4 style={{ fontSize: 15, fontWeight: 600, marginTop: 2 }}>{selectedLog.stage}</h4>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelectedLog(null)}>
              ✕ Close
            </button>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 12 }}>{selectedLog.details}</p>
          <div style={{ display: 'flex', gap: 20, fontSize: 12, color: 'var(--text-secondary)' }}>
            <div>
              Actor: <strong>{selectedLog.actor}</strong>
            </div>
            <div>
              Application Ref: <strong>{selectedLog.appRef}</strong>
            </div>
            <div>
              Customer: <strong>{selectedLog.customerName}</strong>
            </div>
            <div>
              Channel: <strong>WhatsApp Cloud API</strong>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
