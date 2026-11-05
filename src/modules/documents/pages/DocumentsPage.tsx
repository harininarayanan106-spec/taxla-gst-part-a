import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Upload, FileText, Eye } from 'lucide-react';
import { PageHeader, Badge, TableContainer, Button } from '../../../components/ui';
import { documents, getCustomer, getApplication } from '../../../data/mockData';

const statusMap: Record<string, 'success' | 'warning' | 'error' | 'info' | 'neutral'> = {
  requested: 'neutral', uploaded: 'info', processing: 'warning', extracted: 'info',
  needs_review: 'warning', accepted: 'success', rejected: 'error', replacement_required: 'error',
};

export function DocumentsPage() {
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const filtered = documents.filter(d => {
    const match = q === '' || d.name.toLowerCase().includes(q.toLowerCase()) || d.category.toLowerCase().includes(q.toLowerCase());
    const sf = statusFilter === 'all' || d.status === statusFilter;
    return match && sf;
  });

  return (
    <div>
      <PageHeader title="Document Library" subtitle="Cross-application document management and review." breadcrumbs={[{ label: 'Documents' }]} actions={<Button variant="primary" icon={<Upload size={16} />}>Upload Document</Button>} />

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--text-muted)' }} />
          <input className="input" style={{ paddingLeft: 34, width: 280 }} placeholder="Search documents…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="accepted">Accepted</option><option value="needs_review">Needs Review</option><option value="rejected">Rejected</option><option value="requested">Requested</option>
        </select>
      </div>

      <TableContainer>
        <table className="table">
          <thead><tr><th>Filename</th><th>Category</th><th>Customer</th><th>Application</th><th>Upload Date</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {filtered.map(d => {
              const app = getApplication(d.appId);
              const cust = getCustomer(app?.customerId);
              return (
                <tr key={d.id}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><FileText size={14} style={{ color: 'var(--text-muted)' }} />{d.name || '—'}</div></td>
                  <td>{d.category}</td>
                  <td>{cust.id ? <Link to={`/customers/${cust.id}`} style={{ color: 'var(--orange-deep)' }}>{cust.name}</Link> : cust.name}</td>
                  <td>{app ? <Link to={`/applications/${app.id}`} style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{app.ref}</Link> : '—'}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.uploaded ? d.uploaded.slice(0, 10) : '—'}</td>
                  <td><Badge variant={statusMap[d.status]} size="sm">{d.status.replace(/_/g, ' ')}</Badge></td>
                  <td>{d.name && <Button variant="ghost" size="sm" icon={<Eye size={14} />}>Review</Button>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}><p style={{ fontSize: 14 }}>No documents found.</p></div>}
      </TableContainer>
    </div>
  );
}
