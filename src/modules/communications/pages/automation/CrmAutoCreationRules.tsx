import { useState } from 'react';
import {
  CheckCircle2, AlertTriangle, Play
} from 'lucide-react';
import { Card, Button, Badge } from '../../../../components/ui';
import { defaultAutoCreationConfig, type AutoCreationRuleConfig } from '../../../../data/automationMockData';
import { employees } from '../../../../data/mockData';

export function CrmAutoCreationRules() {
  const [config, setConfig] = useState<AutoCreationRuleConfig>(defaultAutoCreationConfig);
  const [activeTab, setActiveTab] = useState<'pipeline' | 'duplicates' | 'partial_failure'>('pipeline');
  const [simulationRunning, setSimulationRunning] = useState(false);

  const runSimulation = () => {
    setSimulationRunning(true);
    setTimeout(() => {
      setSimulationRunning(false);
    }, 600);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Sub Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="tabs" style={{ margin: 0 }}>
          <button
            className={`tab ${activeTab === 'pipeline' ? 'active' : ''}`}
            onClick={() => setActiveTab('pipeline')}
          >
            Auto-Creation Pipeline
          </button>
          <button
            className={`tab ${activeTab === 'duplicates' ? 'active' : ''}`}
            onClick={() => setActiveTab('duplicates')}
          >
            Duplicate Resolution Rules
          </button>
          <button
            className={`tab ${activeTab === 'partial_failure' ? 'active' : ''}`}
            onClick={() => setActiveTab('partial_failure')}
          >
            Partial Failure Failsafe
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            icon={<Play size={14} />}
            onClick={runSimulation}
            disabled={simulationRunning}
          >
            {simulationRunning ? 'Running Test...' : 'Simulate Customer Enquiry'}
          </Button>
          <Button variant="primary" size="sm">
            Save Rule Set
          </Button>
        </div>
      </div>

      {activeTab === 'pipeline' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24 }}>
          {/* Left: Step Sequence Workflow Builder */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Step 1: Customer Matching */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--orange-tint)', color: 'var(--orange-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                    1
                  </div>
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 600 }}>Customer Matching Stage</h4>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Identifies whether contact belongs to an existing client</span>
                  </div>
                </div>
                <Badge variant="success" size="sm">Active Step</Badge>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Match incoming WhatsApp sender against existing CRM Customer profiles using selected keys:
              </div>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={config.customerMatching.matchByPhone}
                    onChange={e => setConfig({ ...config, customerMatching: { ...config.customerMatching, matchByPhone: e.target.checked } })}
                  />
                  WhatsApp Phone Number (E.164 match)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={config.customerMatching.matchByPan}
                    onChange={e => setConfig({ ...config, customerMatching: { ...config.customerMatching, matchByPan: e.target.checked } })}
                  />
                  PAN Card Number (if provided in chat)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={config.customerMatching.matchByEmail}
                    onChange={e => setConfig({ ...config, customerMatching: { ...config.customerMatching, matchByEmail: e.target.checked } })}
                  />
                  Email Address
                </label>
              </div>
            </Card>

            {/* Step 2: Lead Matching & Creation */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--orange-tint)', color: 'var(--orange-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                    2
                  </div>
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 600 }}>Lead Linking or Creation</h4>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Checks existing leads or automatically spawns new qualified lead</span>
                  </div>
                </div>
                <Badge variant="success" size="sm">Preserves Source</Badge>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Default Lead Source</label>
                  <input className="input" value={config.leadCreation.sourceDefault} readOnly />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Initial Lead Qualification Status</label>
                  <select className="select" value={config.leadCreation.initialStatus} onChange={e => setConfig({ ...config, leadCreation: { ...config.leadCreation, initialStatus: e.target.value as any } })}>
                    <option value="qualified">Qualified (Passed Qualification)</option>
                    <option value="new">New (Needs Call Verification)</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Step 3: Application Creation */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--orange-tint)', color: 'var(--orange-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                    3
                  </div>
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 600 }}>Application Creation & Linking</h4>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Creates canonical application record with TX-YYYY-XXXX reference</span>
                  </div>
                </div>
                <Badge variant="orange" size="sm">Core Entity</Badge>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Generates a unified statutory case folder. Connects Customer + Lead + WhatsApp Conversation ID into one persistent reference.
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Auto-generate Prefix:</span>
                <code style={{ fontSize: 12, padding: '2px 8px', background: 'var(--surface-3)', borderRadius: 4, fontFamily: 'var(--mono)' }}>TX-2026-XXXX</code>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>Default Priority:</span>
                <Badge variant="error" size="sm">High Priority (SLA 4h)</Badge>
              </div>
            </Card>

            {/* Step 4: Employee Assignment */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--orange-tint)', color: 'var(--orange-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                    4
                  </div>
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 600 }}>Employee Assignment Rule</h4>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Assigns responsible officer in CRM (not in WhatsApp)</span>
                  </div>
                </div>
                <Badge variant="neutral" size="sm">Internal CRM Action</Badge>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Assignment Strategy</label>
                  <select
                    className="select"
                    value={config.employeeAssignment.strategy}
                    onChange={e => setConfig({ ...config, employeeAssignment: { ...config.employeeAssignment, strategy: e.target.value as any } })}
                  >
                    <option value="workload_balanced">Workload-Balanced (Lowest Active Apps)</option>
                    <option value="service_specialist">Service Specialist (Udyam Team)</option>
                    <option value="round_robin">Round-Robin Rotation</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>Escalation / Fallback Officer</label>
                  <select className="select" value={config.employeeAssignment.fallbackEmployeeId} onChange={e => setConfig({ ...config, employeeAssignment: { ...config.employeeAssignment, fallbackEmployeeId: Number(e.target.value) } })}>
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                    ))}
                  </select>
                </div>
              </div>
            </Card>

            {/* Step 5: Requirement Form Link Delivery */}
            <Card>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--orange-tint)', color: 'var(--orange-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                    5
                  </div>
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 600 }}>Requirement Form & Document-First WhatsApp Delivery</h4>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Dispatches personalized portal link + document drop prompt</span>
                  </div>
                </div>
                <Badge variant="success" size="sm">Dual Channel</Badge>
              </div>
              <textarea
                className="input"
                rows={4}
                style={{ width: '100%', fontSize: 12, lineHeight: 1.5, fontFamily: 'inherit' }}
                value={config.formDelivery.messageTemplate}
                onChange={e => setConfig({ ...config, formDelivery: { ...config.formDelivery, messageTemplate: e.target.value } })}
              />
            </Card>
          </div>

          {/* Right: Simulation Panel */}
          <div>
            <div style={{ position: 'sticky', top: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600 }}>Simulation & Record Graph</h4>
                <Badge variant={simulationRunning ? 'warning' : 'success'} size="sm">
                  {simulationRunning ? 'Processing...' : 'Simulated Pipeline'}
                </Badge>
              </div>

              <Card style={{ background: 'var(--white)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Fictional Enquiry Test: <strong>Sample Applicant</strong> (+91 98765 43210)
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {/* Customer Match Result */}
                  <div style={{ padding: 12, background: 'var(--surface-1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Customer Matching</span>
                      <Badge variant="info" size="sm">New Profile</Badge>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>Sample Applicant</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>No existing customer match. Spawns new CRM Customer.</div>
                  </div>

                  {/* Lead Result */}
                  <div style={{ padding: 12, background: 'var(--surface-1)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Lead Record</span>
                      <Badge variant="success" size="sm">Auto-Linked</Badge>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4 }}>Auto Lead Record</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Source: WhatsApp · Service: MSME/Udyam · Status: Qualified</div>
                  </div>

                  {/* Application Result */}
                  <div style={{ padding: 12, background: 'var(--orange-tint)', borderRadius: 'var(--radius-md)', border: '1px solid var(--orange-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--orange-deep)', textTransform: 'uppercase' }}>Statutory Application</span>
                      <Badge variant="orange" size="sm">TX-NEW</Badge>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 4, color: 'var(--text-primary)' }}>MSME / Udyam Certificate</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                      Assigned To: <strong>{employees[0]?.name || 'Operations Lead'}</strong> (Workload Policy)
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      Collection: <strong>Dual (Form + WhatsApp Document Intake)</strong>
                    </div>
                  </div>

                  {/* WhatsApp Dispatch Confirmation */}
                  <div style={{ padding: 12, background: 'var(--success-bg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--success-border)', color: 'var(--success)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 12 }}>
                      <CheckCircle2 size={14} /> WhatsApp Link Dispatched
                    </div>
                    <div style={{ fontSize: 11, color: '#333', marginTop: 4 }}>
                      Delivered requirement form token to applicant with prompt to drop documents directly.
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'duplicates' && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>Duplicate Detection & Conflict Review</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                When an existing Customer or Lead matches the incoming WhatsApp phone or PAN, TAXLA prompts employee review instead of creating duplicate records.
              </p>
            </div>
            <Badge variant="warning">Review Required on Match</Badge>
          </div>

          {/* Example Duplicate Match Case */}
          <div style={{ border: '1px solid var(--warning-border)', borderRadius: 'var(--radius-md)', padding: 16, background: 'var(--warning-bg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <AlertTriangle size={18} style={{ color: 'var(--warning)' }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--warning)' }}>
                Rule Demonstration: Duplicate Conflict Detection & Split Policy
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, background: 'var(--white)', padding: 14, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Incoming WhatsApp Contact</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>Enquiry Applicant</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Phone: +91 98765 43210</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Requested: Statutory Registration</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Existing Customer Profile</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>Matching Profile Record</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Active Applications: In Progress</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Assigned Officer: {employees[0]?.name || 'Operations Lead'}</div>
              </div>
            </div>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Button variant="secondary" size="sm">Create Separate Sub-Account</Button>
              <Button variant="primary" size="sm">Link to Existing Profile</Button>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'partial_failure' && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>Partial Failure Recovery Policies</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                Ensure idempotency: If lead creation succeeds but application creation fails, retry safely without creating duplicate leads.
              </p>
            </div>
            <Badge variant="neutral">Idempotent Pipeline</Badge>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ padding: 14, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Lead Created, Application Creation Failed</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Preserves Lead ID; retries Application service creation using existing lead identifier without re-inserting CRM lead.
                </div>
              </div>
              <Badge variant="success" size="sm">Automated Safe Retry</Badge>
            </div>

            <div style={{ padding: 14, border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Application Created, WhatsApp Delivery Rate Limited (429)</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Queues message with exponential backoff; does not regenerate application ref or reset requirements token.
                </div>
              </div>
              <Badge variant="success" size="sm">Exponential Backoff</Badge>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
