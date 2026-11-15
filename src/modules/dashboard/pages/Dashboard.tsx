
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus, AlertTriangle, Clock, FileCheck, Workflow, TrendingUp, ChevronRight,
  CheckCircle2, Circle, User, ShieldCheck
} from 'lucide-react';
import { LinkButton, Card, PageHeader, Badge, Avatar, ProgressBar } from '../../../components/ui';
import {
  applications, getCustomer, getEmployee, tasks, activityEvents,
  currentUserId, stageLabels, workflowRuns, syncDatabaseState, type AppStage,
} from '../../../data/mockData';

export function Dashboard() {
  const [, setRefreshKey] = useState(0);

  useEffect(() => {
    syncDatabaseState();
    const handleUpdate = () => setRefreshKey(k => k + 1);
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, []);

  const myTasks = tasks.filter(t => t.assignee === currentUserId && t.status !== 'completed');
  const attentionApps = applications.filter(a =>
    ['awaiting_review', 'validation_required', 'awaiting_customer', 'outcome_verification', 'failed'].includes(a.stage)
  ).slice(0, 6);
  const recentActivity = activityEvents.slice(0, 6);
  const waitingCheckpoints = workflowRuns.filter(w => w.status === 'waiting_human' || w.checkpoint);

  const activeAppsCount = applications.filter(a => !['completed', 'cancelled'].includes(a.stage)).length;
  const awaitingCustomerCount = applications.filter(a => a.stage === 'awaiting_customer').length;
  const awaitingReviewCount = applications.filter(a => a.stage === 'awaiting_review').length;
  const automationAttentionCount = applications.filter(a => ['awaiting_human', 'outcome_verification', 'failed'].includes(a.stage)).length;

  const totalApps = applications.length;
  const reqCount = applications.filter(a => ['draft', 'requirements_pending'].includes(a.stage)).length;
  const docCount = applications.filter(a => a.stage === 'documents_pending').length;
  const valCount = applications.filter(a => a.stage === 'validation_required').length;
  const revCount = applications.filter(a => a.stage === 'awaiting_review').length;
  const autoCount = applications.filter(a => ['approved', 'automation_running', 'awaiting_human'].includes(a.stage)).length;
  const compCount = applications.filter(a => a.stage === 'completed').length;

  const todayStr = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={`Operational overview for ${todayStr}`}
        actions={
          <>
            <LinkButton to="/leads/new" variant="secondary" icon={<Plus size={16} />}>New Lead</LinkButton>
            <LinkButton to="/applications/new" variant="primary" icon={<Plus size={16} />}>New Application</LinkButton>
          </>
        }
      />

      {/* Dynamic KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard icon={<FileCheck size={18} />} label="Active Applications" value={String(activeAppsCount)} desc="Across all services" variant="info" trend={`${activeAppsCount} active`} />
        <KpiCard icon={<Clock size={18} />} label="Awaiting Customer" value={String(awaitingCustomerCount)} desc="Missing info or documents" variant="warning" trend={awaitingCustomerCount > 0 ? `${awaitingCustomerCount} pending action` : 'Up to date'} />
        <KpiCard icon={<AlertTriangle size={18} />} label="Awaiting Review" value={String(awaitingReviewCount)} desc="Pending employee review" variant="orange" trend={awaitingReviewCount > 0 ? `${awaitingReviewCount} pending approval` : 'Queue clear'} />
        <KpiCard icon={<Workflow size={18} />} label="Automation Attention" value={String(automationAttentionCount)} desc="Checkpoints & failures" variant="error" trend={automationAttentionCount > 0 ? `${automationAttentionCount} need attention` : 'All nominal'} />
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
                {attentionApps.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
                      No applications currently require attention.
                    </td>
                  </tr>
                ) : (
                  attentionApps.map(app => {
                    const cust = getCustomer(app.customerId);
                    const emp = getEmployee(app.assignedTo) ?? {
                      initials: 'U',
                      name: 'Unassigned',
                    };
                    return (
                      <tr key={app.id} className="clickable" onClick={() => window.location.assign(`#/applications/${app.id}`)}>
                        <td style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500 }}>{app.ref}</td>
                        <td>{cust.name}</td>
                        <td>{app.service}</td>
                        <td><StagePill stage={app.stage} /></td>
                        <td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Avatar initials={emp.initials} size={24} /><span style={{ fontSize: 12 }}>{emp.name.split(' ')[0]}</span></div></td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Just now</td>
                      </tr>
                    );
                  })
                )}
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
            <Link to="/tasks" style={{ display: 'block', padding: '10px 16px', textAlign: 'center', fontSize: 13, color: 'var(--orange-deep)', borderTop: '1px solid var(--border)' }}>All tasks</Link>
          </Card>

          <Card pad={false}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ fontSize: 14 }}>Human Checkpoints</h3>
            </div>
            {waitingCheckpoints.length === 0 ? (
              <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                <ShieldCheck size={24} style={{ color: 'var(--success)', margin: '0 auto 6px' }} />
                <div>No checkpoints waiting for action</div>
              </div>
            ) : (
              waitingCheckpoints.slice(0, 2).map(c => (
                <div key={c.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Badge variant="warning" dot>Waiting</Badge>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{c.checkpoint || 'Action Required'}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.ref} · {c.step}</div>
                  <Link to={`/workflows/checkpoints`} style={{ fontSize: 12, color: 'var(--orange-deep)', marginTop: 6, display: 'inline-block' }}>Open checkpoint →</Link>
                </div>
              ))
            )}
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
            {recentActivity.length === 0 ? (
              <div style={{ padding: '36px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No recent activity recorded yet.
              </div>
            ) : (
              recentActivity.map(ev => (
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
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Just now</div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 14 }}>Applications by Stage</h3>
            <Badge variant="neutral" size="sm">{totalApps} total</Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <StageBar label="Requirements" count={reqCount} pct={totalApps > 0 ? Math.round((reqCount / totalApps) * 100) : 0} />
            <StageBar label="Documents" count={docCount} pct={totalApps > 0 ? Math.round((docCount / totalApps) * 100) : 0} />
            <StageBar label="Validation" count={valCount} pct={totalApps > 0 ? Math.round((valCount / totalApps) * 100) : 0} />
            <StageBar label="Review" count={revCount} pct={totalApps > 0 ? Math.round((revCount / totalApps) * 100) : 0} />
            <StageBar label="Automation" count={autoCount} pct={totalApps > 0 ? Math.round((autoCount / totalApps) * 100) : 0} />
            <StageBar label="Completed" count={compCount} pct={totalApps > 0 ? Math.round((compCount / totalApps) * 100) : 0} />
          </div>
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <TrendingUp size={14} />
            <span>Real-time statutory pipeline metric</span>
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
        <span>{label}</span><span className="tabular" style={{ color: 'var(--text-secondary)' }}>{count} ({pct}%)</span>
      </div>
      <ProgressBar value={pct} />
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
