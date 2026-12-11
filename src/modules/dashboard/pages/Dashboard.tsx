import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, FileCheck2, Plus } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, LinkButton, PageHeader } from '../../../components/ui';
import { dashboardApi, type DashboardMetrics } from '../../../services/api/dashboard.service';
import './dashboard.css';

const STAGE_COLORS = ['#3788d8', '#f59a23', '#8b6be8', '#35b87a', '#35b4bd', '#8bb8e8', '#9ca3af', '#dc5965'];

export function Dashboard() {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [range, setRange] = useState('7');
  const [draftRange, setDraftRange] = useState('7');
  const [stage, setStage] = useState('all');
  const [draftStage, setDraftStage] = useState('all');
  const [service, setService] = useState('all');
  const [draftService, setDraftService] = useState('all');
  const [assignee, setAssignee] = useState('all');
  const [draftAssignee, setDraftAssignee] = useState('all');

  const loadMetrics = async () => {
    setLoading(true);
    setError('');
    try {
      setMetrics(await dashboardApi.getMetrics());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dashboard metrics are temporarily unavailable.');
      setMetrics(null);
    } finally { setLoading(false); }
  };
  useEffect(() => { void loadMetrics(); }, []);

  const filteredStages = useMemo(() => (metrics?.applications_by_stage ?? []).filter(row => stage === 'all' || row.stage === stage), [metrics, stage]);
  const filteredServices = useMemo(() => (metrics?.applications_by_service ?? []).filter(row => service === 'all' || row.service === service), [metrics, service]);
  const filteredWorkload = useMemo(() => (metrics?.team_workload ?? []).filter(row => assignee === 'all' || String(row.user_id ?? '') === assignee), [metrics, assignee]);
  const displayStages = filteredStages;
  const displayTotal = displayStages.reduce((sum, item) => sum + item.count, 0);
  const visibleRuns = (metrics?.bot_runs_last_14_days ?? []).slice(range === '7' ? -7 : -14);
  const stageTotal = filteredStages.reduce((sum, item) => sum + item.count, 0);
  const allStageTotal = metrics?.applications_by_stage.reduce((sum, item) => sum + item.count, 0) ?? 0;
  const totalRuns7d = (metrics?.bot_runs_last_14_days.slice(-7) ?? []).reduce((sum, day) => sum + day.success + day.failed, 0);
  const successfulRuns7d = (metrics?.bot_runs_last_14_days.slice(-7) ?? []).reduce((sum, day) => sum + day.success, 0);
  const successRate = totalRuns7d ? Math.round(successfulRuns7d / totalRuns7d * 100) : null;
  const today = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const serviceOptions = metrics?.applications_by_service ?? [];
  const stageOptions = metrics?.applications_by_stage ?? [];
  const assigneeOptions = metrics?.team_workload ?? [];
  const failedRuns = metrics?.needs_attention.filter(item => item.kind === 'failed_run') ?? [];

  return <div className="dashboard-page">
    <PageHeader title="Dashboard" subtitle={`Operational overview for ${today}`} actions={<>
      <LinkButton to="/leads/new" variant="secondary" icon={<Plus size={16} />}>New Lead</LinkButton>
      <LinkButton to="/applications/new" variant="primary" icon={<Plus size={16} />}>New Application</LinkButton>
    </>} />

    <section className="dashboard-filters" aria-label="Dashboard filters">
      <div className="filter-title"><img src="/filter.png" alt="" /><strong>Filters</strong></div>
      <label>Service<select value={draftService} onChange={event => setDraftService(event.target.value)}><option value="all">All Services</option>{serviceOptions.map(item => <option value={item.service} key={item.service}>{item.service}</option>)}</select></label>
      <label>Stage<select value={draftStage} onChange={event => setDraftStage(event.target.value)}><option value="all">All Stages</option>{stageOptions.map(item => <option value={item.stage} key={item.stage}>{formatLabel(item.stage)}</option>)}</select></label>
      <label>Assigned To<select value={draftAssignee} onChange={event => setDraftAssignee(event.target.value)}><option value="all">All Users</option>{assigneeOptions.map(item => <option value={String(item.user_id ?? '')} key={item.user_id ?? 'unassigned'}>{item.name}</option>)}</select></label>
      <label>Date Range<select value={draftRange} onChange={event => setDraftRange(event.target.value)}><option value="7">Last 7 Days</option><option value="14">Last 14 Days</option></select></label>
      <div className="filter-actions"><button className="reset-filter" onClick={() => { setDraftService('all'); setDraftStage('all'); setDraftAssignee('all'); setDraftRange('7'); setService('all'); setStage('all'); setAssignee('all'); setRange('7'); }}>Reset</button><button className="apply-filter" onClick={() => { setService(draftService); setStage(draftStage); setAssignee(draftAssignee); setRange(draftRange); }}>Apply</button></div>
    </section>

    {error && <div className="dashboard-error" role="alert"><AlertTriangle size={17} /><span>Live dashboard data is unavailable. No sample values are being shown.</span><button onClick={() => void loadMetrics()} disabled={loading}>{loading ? 'Checking…' : 'Retry'}</button></div>}
    {loading && !metrics && <div className="dashboard-loading-note">Loading live dashboard metrics…</div>}

    <div className="dashboard-kpis">
      <Kpi icon="/applications.png" label="Active Applications" value={metrics?.active_applications} detail="Across all services" tone="blue" />
      <Kpi icon="/customer-waiting.png" label="Awaiting Customer" value={metrics?.applications_by_stage.find(item => item.stage === 'awaiting_customer')?.count} detail="Missing info or documents" tone="amber" />
      <Kpi icon="/review.png" label="Awaiting Review" value={metrics?.pending_reviews} detail="Pending employee review" tone="orange" />
      <Kpi icon="/automation.png" label="Automation Attention" value={metrics ? failedRuns.length : undefined} detail="Checkpoints & failures" tone="red" />
    </div>

    {metrics && allStageTotal === 0 && <div className="dashboard-empty"><FileCheck2 size={22} /><div><strong>No applications yet</strong><span>When your team starts processing applications, your operational metrics will appear here.</span></div><Link to="/applications/new">Create an application</Link></div>}

    <div className="dashboard-main-grid">
      <Card className="dashboard-panel stage-panel"><PanelHeading title="Applications by Stage" caption={`${displayTotal.toLocaleString('en-IN')} shown · ${allStageTotal.toLocaleString('en-IN')} total`} />
        {!metrics ? <EmptyChart>Stage breakdown will appear when live data is available.</EmptyChart> : !stageTotal ? <EmptyChart>No applications to break down yet.</EmptyChart> : <div className="stage-chart"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={displayStages} dataKey="count" nameKey="stage" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="var(--white)">{displayStages.map(item => { const colorIndex = metrics!.applications_by_stage.findIndex(source => source.stage === item.stage); return <Cell key={item.stage} fill={STAGE_COLORS[colorIndex % STAGE_COLORS.length]} />; })}</Pie><Tooltip formatter={(value, _name, item) => [value, formatLabel(String(item.payload.stage))]} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{displayTotal.toLocaleString('en-IN')}</strong><span>Total</span></div></div><div className="stage-legend">{displayStages.map(item => { const colorIndex = metrics!.applications_by_stage.findIndex(source => source.stage === item.stage); return <div key={item.stage}><i style={{ background: STAGE_COLORS[colorIndex % STAGE_COLORS.length] }} /><span>{formatLabel(item.stage)}</span><b>{item.count.toLocaleString('en-IN')}</b></div>; })}</div></div>}
      </Card>

      <Card className="dashboard-panel trend-panel"><div className="trend-heading"><PanelHeading title="Automation Runs Trend" caption={`Run outcomes · last ${range} days`} /><div className="range-toggle" role="group" aria-label="Trend range"><button type="button" className={range === '7' ? 'selected' : ''} aria-pressed={range === '7'} onClick={() => { setRange('7'); setDraftRange('7'); }}>7 days</button><button type="button" className={range === '14' ? 'selected' : ''} aria-pressed={range === '14'} onClick={() => { setRange('14'); setDraftRange('14'); }}>14 days</button></div></div>
        {!metrics ? <EmptyChart>Automation trend will appear when live data is available.</EmptyChart> : visibleRuns.every(day => day.success + day.failed === 0) ? <EmptyChart>No application trend data for this period.</EmptyChart> : <div className="trend-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={visibleRuns} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" /><XAxis dataKey="date" tickFormatter={value => new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} /><Tooltip labelFormatter={value => String(value)} /><Legend wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="success" name="Successful runs" stackId="runs" fill="#3788d8" radius={[3, 3, 0, 0]} /><Bar dataKey="failed" name="Failed runs" stackId="runs" fill="#f59a23" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer></div>}
      </Card>

      <div className="dashboard-side-stack">
        <Card className="dashboard-panel side-panel"><div className="section-title-row"><PanelHeading title="My Tasks" caption="Open tasks by assignee" /><Link className="panel-link" to="/tasks">View all →</Link></div>{!metrics ? <EmptyChart>Task summary will appear when live data is available.</EmptyChart> : !filteredWorkload.length ? <EmptyChart>No pending tasks.</EmptyChart> : <div className="task-list">{filteredWorkload.slice(0, 3).map(person => <div className="task-row" key={person.user_id ?? 'unassigned'}><span className="task-icon"><img src="/task.png" alt="" /></span><span className="task-name">{person.name}</span><b>{person.open_tasks}</b></div>)}</div>}</Card>
        <Card className="dashboard-panel side-panel"><PanelHeading title="Automation Health" caption="Attempt outcomes · last 7 days" />{!metrics ? <EmptyChart>Health status will appear when live data is available.</EmptyChart> : successRate === null ? <EmptyChart>No runs in the last 7 days.</EmptyChart> : <div className="health-content"><div className="health-summary"><span className="health-check"><img src="/health.png" alt="" /></span><strong>{successRate}%</strong><span className="health-label">Successful runs (last 7 days)</span></div><div className="health-track"><span style={{ width: `${successRate}%` }} /></div></div>}</Card>
      </div>

      <Card className="dashboard-panel activity-panel"><div className="section-title-row"><PanelHeading title="Recent Activity" caption="Latest events" /><Link className="panel-link" to="/audit-logs">View all →</Link></div><EmptyChart>{metrics ? 'No recent activity recorded yet.' : 'Recent activity will appear when live data is available.'}</EmptyChart></Card>

      <Card className="dashboard-panel attention-panel"><div className="section-title-row"><PanelHeading title="Applications Requiring Attention" caption="Failed automation runs and overdue tasks" /><Link className="panel-link" to="/workflows/runs">View all →</Link></div>{!metrics ? <EmptyChart>Attention items will appear when live data is available.</EmptyChart> : !metrics.needs_attention.length ? <EmptyChart>No failed runs or overdue tasks.</EmptyChart> : <div className="attention-table-wrap"><table className="attention-table"><thead><tr><th>ITEM</th><th>TYPE</th><th>DETAIL</th><th /></tr></thead><tbody>{metrics.needs_attention.slice(0, 5).map(item => <tr key={`${item.kind}-${item.id}`}><td>{item.title}</td><td><span className={`attention-pill ${item.kind}`}>{item.kind === 'failed_run' ? 'Failed run' : 'Overdue task'}</span></td><td>{item.detail}</td><td><Link to={item.href}>Open →</Link></td></tr>)}</tbody></table></div>}</Card>

      <Card className="dashboard-panel service-panel"><PanelHeading title="Applications by Service" caption="Current application mix" />{!metrics ? <EmptyChart>Service breakdown will appear when live data is available.</EmptyChart> : !filteredServices.length ? <EmptyChart>No service applications yet.</EmptyChart> : <div className="service-list">{filteredServices.map(item => { const total = metrics.applications_by_service.reduce((sum, serviceItem) => sum + serviceItem.count, 0); const percent = total ? Math.round(item.count / total * 100) : 0; return <div className="service-row" key={item.service}><div><span>{item.service}</span><b>{percent}%</b></div><div className="service-track"><span style={{ width: `${percent}%` }} /></div></div>; })}</div>}</Card>
    </div>
  </div>;
}

function Kpi({ icon, label, value, detail, tone }: { icon: string; label: string; value?: number; detail: string; tone: string }) {
  return <Card className="dashboard-kpi"><div className="kpi-top"><span>{label}</span><i className={`kpi-icon ${tone}`}><img src={icon} alt="" /></i></div><div className="kpi-value"><strong>{value === undefined ? '—' : value.toLocaleString('en-IN')}</strong><span className={`kpi-trend ${value === undefined || tone === 'red' ? 'neutral' : 'positive'}`}>{value === undefined ? 'Unavailable' : 'Live'}</span></div><small>{detail}</small></Card>;
}
function PanelHeading({ title, caption }: { title: string; caption: string }) { return <div className="panel-heading"><div><h2>{title}</h2><p>{caption}</p></div></div>; }
function EmptyChart({ children }: { children: React.ReactNode }) { return <div className="chart-empty">{children}</div>; }
function formatLabel(value: string) { return value.replaceAll('_', ' ').replace(/\b\w/g, char => char.toUpperCase()); }
