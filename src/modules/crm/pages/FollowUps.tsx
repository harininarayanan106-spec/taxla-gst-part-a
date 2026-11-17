
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { leads, getEmployee } from '../../../data/mockData';

export function FollowUps() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const followUpLeads = leads.filter(l => l.nextFollowUp);

  return (
    <div>
      <PageHeader title="Follow-ups" subtitle="Prioritised queue of pending follow-up actions." breadcrumbs={[{ label: 'Follow-ups' }]} actions={<Button variant="primary" icon={<CalendarClock size={16} />}>Schedule Follow-up</Button>} />

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['all', 'today', 'overdue', 'upcoming'].map(f => <Button key={f} variant={filter === f ? 'secondary' : 'ghost'} size="sm" onClick={() => setFilter(f)}>{f.charAt(0).toUpperCase() + f.slice(1)}</Button>)}
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Customer / Lead</th><th>Service</th><th>Reason</th><th>Due Date</th><th>Assigned</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {followUpLeads.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                  <CalendarClock size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>
                    No pending follow-ups
                  </div>
                  <div style={{ fontSize: 13 }}>
                    You have no scheduled follow-up reminders right now.
                  </div>
                </td>
              </tr>
            ) : (
              followUpLeads.map(l => {
                const emp = getEmployee(l.assignedTo) ?? {
                  name: 'Unassigned',
                };
                const isOverdue = new Date(l.nextFollowUp) < new Date();
                return (
                  <tr key={l.id} className="clickable" onClick={() => navigate(`/leads/${l.id}`)}>
                    <td style={{ fontWeight: 500 }}>{l.name}</td>
                    <td>{l.service}</td>
                    <td style={{ fontSize: 12 }}>{l.status === 'new' ? 'Initial contact' : l.status === 'contacted' ? 'Qualification follow-up' : 'Check-in'}</td>
                    <td style={{ fontSize: 12 }}>{l.nextFollowUp.slice(0, 10)}</td>
                    <td>{emp.name.split(' ')[0]}</td>
                    <td>{isOverdue ? <Badge variant="error" size="sm">Overdue</Badge> : <Badge variant="info" size="sm">Upcoming</Badge>}</td>
                    <td><Button variant="ghost" size="sm">Complete</Button></td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}
