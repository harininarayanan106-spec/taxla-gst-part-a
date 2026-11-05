import { BarChart3, TrendingUp, Clock, FileText, Download } from 'lucide-react';
import { Card, PageHeader, Button } from '../../../components/ui';

export function ReportsPage() {
  const reports = [
    { name: 'Application Lifecycle', desc: 'Track applications through each stage', icon: <BarChart3 size={20} />, updated: '2026-10-28' },
    { name: 'Service Volume', desc: 'Volume by service type over time', icon: <TrendingUp size={20} />, updated: '2026-10-28' },
    { name: 'Turnaround Time', desc: 'Average processing time per application', icon: <Clock size={20} />, updated: '2026-10-27' },
    { name: 'Employee Workload', desc: 'Assigned apps and tasks per employee', icon: <FileText size={20} />, updated: '2026-10-28' },
    { name: 'Missing Information Delays', desc: 'Time spent waiting for customer input', icon: <Clock size={20} />, updated: '2026-10-26' },
    { name: 'Document Review', desc: 'Document review throughput and rejection rate', icon: <FileText size={20} />, updated: '2026-10-25' },
    { name: 'Payment Reconciliation', desc: 'Payment status and reconciliation summary', icon: <TrendingUp size={20} />, updated: '2026-10-28' },
    { name: 'Automation Reliability', desc: 'Workflow success, failure and checkpoint rates', icon: <BarChart3 size={20} />, updated: '2026-10-28' },
  ];

  return (
    <div>
      <PageHeader title="Operational Reports" subtitle="Analytics for operational decisions and performance monitoring." breadcrumbs={[{ label: 'Reports' }]} actions={<Button variant="secondary" icon={<Download size={16} />}>Export History</Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {reports.map(r => (
          <Card key={r.name} style={{ cursor: 'pointer' }}>
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--orange-tint)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>{r.icon}</div>
            <h3 style={{ fontSize: 14, marginBottom: 4 }}>{r.name}</h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>{r.desc}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Updated {r.updated}</span>
              <Button variant="ghost" size="sm">View →</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
