import { Link } from 'react-router-dom';
import {
  Plus, AlertTriangle, Clock, FileCheck, Workflow, TrendingUp, ChevronRight,
  CheckCircle2, Circle, User,
} from 'lucide-react';
import { LinkButton, Card, PageHeader, Badge, Avatar, ProgressBar } from '../../../components/ui';
import {
  applications, getCustomer, getEmployee, tasks, activityEvents,
  currentUserId, stageLabels, type AppStage,
} from '../../../data/mockData';

export function Dashboard() {
  const myTasks = tasks.filter(t => t.assignee === currentUserId && t.status !== 'completed');
  const attentionApps = applications.filter(a =>
    ['awaiting_review', 'validation_required', 'awaiting_customer', 'outcome_verification', 'failed'].includes(a.stage)
  ).slice(0, 6);
  const recentActivity = activityEvents.slice(0, 6);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Operational overview for 29 October 2026"
        actions={
          <>
            <LinkButton to="/leads/new" variant="secondary" icon={<Plus size={16} />}>New Lead</LinkButton>
            <LinkButton to="/applications/new" variant="primary" icon={<Plus size={16} />}>New Application</LinkButton>
          </>
        }
      />

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard icon={<FileCheck size={18} />} label="Active Applications" value="8" desc="Across all services" variant="info" trend="+2 this week" />
        <KpiCard icon={<Clock size={18} />} label="Awaiting Customer" value="3" desc="Missing info or documents" variant="warning" trend="2 overdue" />
        <KpiCard icon={<AlertTriangle size={18} />} label="Awaiting Review" value="2" desc="Pending employee review" variant="orange" trend="1 overdue" />
        <KpiCard icon={<Workflow size={18} />} label="Automation Attention" value="3" desc="Checkpoints & failures" variant="error" trend="1 uncertain" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, marginBottom: 24 }}>
        {/* Attention table */}
        <Card pad={false}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 15 }}>Applications Requiring Attention</h3>
            <Link to="/applications" style={{ fontSize: 13, color: 'var(--orange-deep)', display: 'flex', alignItems: 'center', gap: 4 }}>View all <ChevronRight size={14} /></Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr><th>Ref</th><th>Customer</th><th>Service</th><th>Stage</th><th>Assigned</th><th>Updated</th></tr>
              </thead>
              <tbody>
                {attentionApps.map(app => {
                  const cust = getCustomer(app.customerId);
                  const emp = getEmployee(app.assignedTo);
                  return (
                    <tr key={app.id} className="clickable" onClick={() => window.location.assign(`#/applications/${app.id}`)}>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{app.ref}</td>
                      <td>{cust.name}</td>
                      <td>{app.service}</td>
                      <td><StagePill stage={app.stage} /></td>
                      <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Avatar initials={emp.initials} size={24} /><span style={{ fontSize: 12 }}>{emp.name.split(' ')[0]}</span></div></td>
                      <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>2h ago</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card pad={false}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: 14 }}>My Tasks</h3>
            </div>
            {myTasks.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No pending tasks</div>
            ) : (
              myTasks.slice(0, 4).map(t => (
                <div key={t.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <Circle size={14} style={{ marginTop: 2, color: 'var(--text-muted)', flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }} className="truncate">{t.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Due {t.due.slice(0, 10)}</div>
                  </div>
                  {t.status === 'overdue' && <Badge variant="error" size="sm">Overdue</Badge>}
                </div>
              ))
            )}
            <Link to="/team/tasks" style={{ display: 'block', padding: '10px 16px', textAlign: 'center', fontSize: 13, color: 'var(--orange-deep)', borderTop: '1px solid var(--border)' }}>All tasks</Link>
          </Card>

          <Card pad={false}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: 14 }}>Human Checkpoints</h3>
            </div>
            <div style={{ padding: '12px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <Badge variant="warning" dot>Waiting</Badge>
                <span style={{ fontSize: 13 }}>CAPTCHA on TX-2026-0165</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Portal authentication required by authorised employee</div>
              <Link to="/automation/checkpoints" style={{ fontSize: 13, color: 'var(--orange-deep)', marginTop: 8, display: 'inline-block' }}>Open checkpoint →</Link>
            </div>
          </Card>
        </div>
      </div>

      {/* Activity feed + chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24 }}>
        <Card pad={false}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 15 }}>Recent Activity</h3>
          </div>
          <div>
            {recentActivity.map(ev => (
              <div key={ev.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ marginTop: 2 }}>
                  {ev.actorType === 'system' ? <Workflow size={16} style={{ color: 'var(--info)' }} /> :
                   ev.actorType === 'customer' ? <User size={16} style={{ color: 'var(--neutral)' }} /> :
                   <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13 }}>
                    <span style={{ fontWeight: 500 }}>{ev.actor}</span>
                    <span style={{ color: 'var(--text-secondary)' }}> · {ev.action}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{ev.detail}</div>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>2h ago</div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 14 }}>Applications by Stage</h3>
            <Badge variant="neutral" size="sm">This week</Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <StageBar label="Requirements" count={2} pct={25} />
            <StageBar label="Documents" count={1} pct={12} />
            <StageBar label="Validation" count={1} pct={12} />
            <StageBar label="Review" count={2} pct={25} />
            <StageBar label="Automation" count={1} pct={12} />
            <StageBar label="Completed" count={1} pct={12} />
          </div>
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <TrendingUp size={14} />
            <span>Illustrative data — bind to real metrics in production</span>
          </div>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ icon, label, value, desc, variant, trend }: {
  icon: React.ReactNode; label: string; value: string; desc: string; variant: 'info' | 'warning' | 'orange' | 'error'; trend: string;
}) {
  const bgMap = { info: 'var(--info-bg)', warning: 'var(--warning-bg)', orange: 'var(--orange-tint)', error: 'var(--error-bg)' };
  const colorMap = { info: 'var(--info)', warning: 'var(--warning)', orange: 'var(--orange-deep)', error: 'var(--error)' };
  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{label}</div>
          <div style={{ fontSize: 28, fontWeight: 600, fontFamily: 'var(--mono)' }} className="tabular">{value}</div>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: bgMap[variant], color: colorMap[variant], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </div>
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>{desc}</div>
      <div style={{ marginTop: 4, fontSize: 12, fontWeight: 500, color: colorMap[variant] }}>{trend}</div>
    </Card>
  );
}

function StageBar({ label, count, pct }: { label: string; count: number; pct: number }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
        <span>{label}</span><span className="tabular" style={{ color: 'var(--text-secondary)' }}>{count}</span>
      </div>
      <ProgressBar value={pct * 4} />
    </div>
  );
}

function StagePill({ stage }: { stage: AppStage }) {
  const map: Record<AppStage, 'orange' | 'warning' | 'error' | 'info' | 'success' | 'neutral'> = {
    draft: 'neutral', requirements_pending: 'neutral', documents_pending: 'warning',
    validation_required: 'warning', awaiting_customer: 'info', payment_pending: 'warning',
    awaiting_review: 'orange', approved: 'success', automation_running: 'info',
    awaiting_human: 'warning', outcome_verification: 'error', completed: 'success',
    failed: 'error', cancelled: 'neutral',
  };
  return <Badge variant={map[stage]} size="sm">{stageLabels[stage]}</Badge>;
}
