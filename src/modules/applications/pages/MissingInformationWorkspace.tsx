import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Send, CheckCircle2
} from 'lucide-react';
import { PageHeader, Card, Button, Badge } from '@/components';
import { getApplication, getCustomer } from '@/data/mockData';
import { RequestInformationDrawer, type MissingIssue } from '@/components/common/RequestInformationDrawer';

export function MissingInformationWorkspace() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const app = getApplication(applicationId || 'a3');
  const customer = getCustomer(app.customerId);

  const [issues, setIssues] = useState<MissingIssue[]>([
    {
      id: 'iss-1',
      type: 'field',
      title: 'Plant & Machinery Investment Value',
      reason: 'Mandatory statutory declaration for MSME classification (Micro < ₹1 Cr)',
      status: 'Missing from documents',
      selected: true,
    },
    {
      id: 'iss-2',
      type: 'field',
      title: 'Previous Year Total Turnover',
      reason: 'Mandatory statutory metric for MSME classification (Micro < ₹5 Cr)',
      status: 'Missing from documents',
      selected: true,
    },
    {
      id: 'iss-3',
      type: 'conflict',
      title: 'Bank Account Number Discrepancy',
      reason: 'Cheque OCR candidate (50200084719283) conflicts with prior profile (50200084719288)',
      status: 'Discrepancy Detected',
      selected: false,
    },
    {
      id: 'iss-4',
      type: 'document',
      title: 'Partnership Deed / Authorisation Letter',
      reason: 'Required because constitution is LLP',
      status: 'Pending Upload',
      selected: false,
    },
  ]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const toggleSelect = (id: string) => {
    setIssues(prev =>
      prev.map(i => (i.id === id ? { ...i, selected: !i.selected } : i))
    );
  };

  const selectedCount = issues.filter(i => i.selected).length;

  const handleSuccess = (_sentMsg: string) => {
    setDrawerOpen(false);
    setSuccessBanner('WhatsApp request dispatched successfully! Customer notified.');
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Applications', to: '/applications' },
          { label: app.ref, to: `/applications/${app.id}` },
          { label: 'Missing Information' },
        ]}
        title="Missing Information Workspace"
        subtitle={`Identify, triage, and batch-request missing statutory details for ${customer.name} (${app.ref}).`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() => navigate(`/applications/${app.id}`)}
            >
              Back to Application
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Send size={14} />}
              disabled={selectedCount === 0}
              onClick={() => setDrawerOpen(true)}
            >
              Request {selectedCount} Selected via WhatsApp
            </Button>
          </div>
        }
      />

      {successBanner && (
        <div style={{ padding: '10px 16px', background: 'var(--success-bg)', border: '1px solid var(--success-border)', borderRadius: 'var(--radius-md)', color: 'var(--success)', fontSize: 13, fontWeight: 500, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckCircle2 size={16} /> {successBanner}
        </div>
      )}

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        <Card style={{ borderLeft: '3px solid var(--error)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Missing Statutory Fields</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--error)', marginTop: 4 }}>2</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Plant investment & Turnover</div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--warning)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Conflicting Evidence</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--warning)', marginTop: 4 }}>1</div>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>Bank account number</div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--info)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Missing Documents</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--info)', marginTop: 4 }}>1</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>Partnership deed scan</div>
        </Card>

        <Card style={{ borderLeft: '3px solid var(--success)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Confirmed Fields</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--success)', marginTop: 4 }}>14</div>
          <div style={{ fontSize: 11, color: 'var(--success)', marginTop: 2 }}>Will NOT be re-requested</div>
        </Card>
      </div>

      {/* Prioritized Issues List */}
      <Card pad={false}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Outstanding Actionable Items</h3>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              Select items to combine into a single, polite WhatsApp message request.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIssues(prev => prev.map(i => ({ ...i, selected: true })))}
            >
              Select All
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIssues(prev => prev.map(i => ({ ...i, selected: false })))}
            >
              Clear
            </Button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {issues.map(item => (
            <div
              key={item.id}
              onClick={() => toggleSelect(item.id)}
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border)',
                background: item.selected ? 'var(--orange-tint)' : 'var(--white)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 14,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={item.selected}
                onChange={() => toggleSelect(item.id)}
                style={{ marginTop: 3, cursor: 'pointer' }}
                onClick={e => e.stopPropagation()}
              />

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{item.title}</span>
                  <Badge variant={item.type === 'field' ? 'error' : item.type === 'conflict' ? 'warning' : 'info'} size="sm">
                    {item.type}
                  </Badge>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Status: {item.status}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                  Why Required: {item.reason}
                </div>
              </div>

              <div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={e => {
                    e.stopPropagation();
                    setIssues(prev => prev.map(i => ({ ...i, selected: i.id === item.id })));
                    setDrawerOpen(true);
                  }}
                >
                  Request Single Item
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Drawer Component */}
      {drawerOpen && (
        <RequestInformationDrawer
          appRef={app.ref}
          customerName={customer.name}
          customerPhone={customer.phone}
          issues={issues}
          onClose={() => setDrawerOpen(false)}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}
