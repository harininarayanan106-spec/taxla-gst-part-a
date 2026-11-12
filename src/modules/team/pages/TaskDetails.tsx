import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Card, PageHeader, Badge, Button } from '../../../components/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { tasks, getEmployee, getApplication } from '../../../data/mockData';

export function TaskDetails() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const numericTaskId = taskId ? Number(taskId) : NaN;
  const task = Number.isInteger(numericTaskId)
    ? tasks.find(t => t.id === numericTaskId)
    : undefined;

  if (!task) {
    return (
      <div>
        <PageHeader
          breadcrumbs={[{ label: 'Tasks', to: '/tasks' }, { label: 'Task Details' }]}
          title="Task Details"
        />
        <EmptyState
          icon={<CheckCircle2 size={48} />}
          title="Task Not Found"
          description="The requested task could not be found or has already been completed."
          action={<Button variant="primary" onClick={() => navigate('/tasks')}>Back to Tasks</Button>}
        />
      </div>
    );
  }

  const emp = getEmployee(task.assignee);
  const app = task.appId ? getApplication(task.appId) : null;

  return (
    <div>
      <PageHeader breadcrumbs={[{ label: 'Tasks', to: '/team/tasks' }, { label: task.title }]} title={task.title} subtitle={`Assigned to ${emp.name}`} actions={<Button variant="secondary" icon={<ArrowLeft size={16} />}>Back</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
        <Card>
          <h3 style={{ fontSize: 14, marginBottom: 16 }}>Task Details</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Description</div><div style={{ fontSize: 13, marginTop: 2 }}>This task is linked to {app?.ref}. Review the associated documents and complete the required action.</div></div>
            <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Checklist</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><input type="checkbox" className="checkbox" defaultChecked /> Verify documents are complete</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><input type="checkbox" className="checkbox" /> Run validation checks</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><input type="checkbox" className="checkbox" /> Submit for review</label>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 24, display: 'flex', gap: 8 }}>
            <Button variant="primary">Mark Complete</Button>
            <Button variant="secondary">Reschedule</Button>
            <Button variant="ghost">Reassign</Button>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h3 style={{ fontSize: 13, marginBottom: 12 }}>Assignment</h3>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{emp.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{emp.role}</div>
          </Card>
          {app && (
            <Card>
              <h3 style={{ fontSize: 13, marginBottom: 8 }}>Linked Application</h3>
              <div style={{ fontSize: 12, fontFamily: 'var(--mono)' }}>{app.ref}</div>
              <Badge variant="neutral" size="sm">{app.stage.replace(/_/g, ' ')}</Badge>
            </Card>
          )}
          <Card>
            <h3 style={{ fontSize: 13, marginBottom: 8 }}>Task Info</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Priority</span><Badge variant={task.priority === 'high' ? 'error' : 'neutral'} size="sm">{task.priority}</Badge></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Due</span><span>{task.due.slice(0, 10)}</span></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-muted)' }}>Status</span><Badge variant="neutral" size="sm">{task.status.replace(/_/g, ' ')}</Badge></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
