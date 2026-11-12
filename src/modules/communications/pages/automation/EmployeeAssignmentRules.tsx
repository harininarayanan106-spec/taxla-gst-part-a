
import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Card, Badge, Avatar } from '../../../../components/ui';
import { employees } from '../../../../data/mockData';

type EmpAssignmentRule = {
  empId: number;
  canReceiveUdyam: boolean;
  canReceiveGst: boolean;
  maxActiveCapacity: number;
  availability: 'online' | 'busy' | 'offline';
};

export const initialEmpAssignmentRules: EmpAssignmentRule[] = [
  {
    empId: 1,
    canReceiveUdyam: true,
    canReceiveGst: true,
    maxActiveCapacity: 20,
    availability: 'online',
  },
  {
    empId: 2,
    canReceiveUdyam: true,
    canReceiveGst: true,
    maxActiveCapacity: 15,
    availability: 'online',
  },
  {
    empId: 3,
    canReceiveUdyam: true,
    canReceiveGst: false,
    maxActiveCapacity: 10,
    availability: 'busy',
  },
  {
    empId: 4,
    canReceiveUdyam: true,
    canReceiveGst: false,
    maxActiveCapacity: 10,
    availability: 'online',
  },
  {
    empId: 5,
    canReceiveUdyam: false,
    canReceiveGst: false,
    maxActiveCapacity: 5,
    availability: 'offline',
  },
];

export function EmployeeAssignmentRules() {
  const [strategy, setStrategy] = useState<
    'workload' | 'service_specialist' | 'round_robin' | 'manual'
  >('workload');

  const [rules, setRules] =
    useState<EmpAssignmentRule[]>(initialEmpAssignmentRules);

  const [fallbackEmp, setFallbackEmp] = useState<number>(1);

  const toggleService = (empId: number, svc: 'udyam' | 'gst') => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.empId === empId) {
          return svc === 'udyam'
            ? { ...r, canReceiveUdyam: !r.canReceiveUdyam }
            : { ...r, canReceiveGst: !r.canReceiveGst };
        }

        return r;
      })
    );
  };

  const getSimulatedAssignee = () => {
    const eligible = rules
      .filter(
        (r) => r.canReceiveUdyam && r.availability !== 'offline'
      )
      .map((r) => {
        const emp = employees.find((e) => e.id === r.empId);

        if (!emp) return null;

        return {
          ...r,
          emp,
          currentLoad: emp.assignedApps || 0,
        };
      })
      .filter((item) => item !== null)
      .sort((a, b) => a.currentLoad - b.currentLoad);

    if (eligible.length === 0) return null;

    return eligible[0];
  };

  const simulatedAssignee = getSimulatedAssignee();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 340px',
        gap: 24,
      }}
    >
      {/* Left: Configuration & Employee Workload Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Strategy Selection */}
        <Card>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 14,
            }}
          >
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>
                Assignment Strategy
              </h3>

              <p
                style={{
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  marginTop: 2,
                }}
              >
                Assignment is an internal statutory CRM operation that pairs
                an officer to the case. It does not send WhatsApp
                notifications directly to officers.
              </p>
            </div>

            <Badge variant="orange">CRM Operation</Badge>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 12,
            }}
          >
            <div
              onClick={() => setStrategy('workload')}
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border:
                  strategy === 'workload'
                    ? '2px solid var(--orange)'
                    : '1px solid var(--border)',
                background:
                  strategy === 'workload'
                    ? 'var(--orange-tint)'
                    : 'var(--white)',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                Workload-Balanced
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-secondary)',
                  marginTop: 4,
                }}
              >
                Dispatches to the available officer with the lowest active
                statutory application queue.
              </div>
            </div>

            <div
              onClick={() => setStrategy('service_specialist')}
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border:
                  strategy === 'service_specialist'
                    ? '2px solid var(--orange)'
                    : '1px solid var(--border)',
                background:
                  strategy === 'service_specialist'
                    ? 'var(--orange-tint)'
                    : 'var(--white)',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                Service Specialization
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-secondary)',
                  marginTop: 4,
                }}
              >
                Restricts MSME applications strictly to certified MSME
                reviewers.
              </div>
            </div>

            <div
              onClick={() => setStrategy('round_robin')}
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                border:
                  strategy === 'round_robin'
                    ? '2px solid var(--orange)'
                    : '1px solid var(--border)',
                background:
                  strategy === 'round_robin'
                    ? 'var(--orange-tint)'
                    : 'var(--white)',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                Round-Robin
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-secondary)',
                  marginTop: 4,
                }}
              >
                Equally alternates new incoming statutory filings among
                active team members.
              </div>
            </div>
          </div>
        </Card>

        {/* Available Officers & Capacity Table */}
        <Card pad={false}>
          <div
            style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>
                Statutory Officers Roster & Service Eligibility
              </h3>

              <p
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  marginTop: 2,
                }}
              >
                Configure which team members are certified to handle Udyam or
                GST applications.
              </p>
            </div>

            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {employees.length} Officers configured
            </span>
          </div>

          <table className="table">
            <thead>
              <tr>
                <th>Officer</th>
                <th>Role</th>
                <th>Current Workload</th>
                <th>MSME / Udyam</th>
                <th>GST Reg</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: 'center',
                      padding: 24,
                      color: 'var(--text-muted)',
                    }}
                  >
                    No officers configured in system.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => {
                  const rule = rules.find((r) => r.empId === emp.id) || {
                    empId: emp.id,
                    canReceiveUdyam: true,
                    canReceiveGst: false,
                    maxActiveCapacity: 10,
                    availability: 'online' as const,
                  };

                  return (
                    <tr key={emp.id}>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <Avatar initials={emp.initials} size={30} />

                          <div>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>
                              {emp.name}
                            </div>

                            <div
                              style={{
                                fontSize: 11,
                                color: 'var(--text-muted)',
                              }}
                            >
                              {emp.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td
                        style={{
                          fontSize: 12,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {emp.role}
                      </td>

                      <td>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <span style={{ fontSize: 13, fontWeight: 600 }}>
                            {emp.assignedApps}
                          </span>

                          <span
                            style={{
                              fontSize: 11,
                              color: 'var(--text-muted)',
                            }}
                          >
                            / {rule.maxActiveCapacity} max
                          </span>
                        </div>
                      </td>

                      <td>
                        <input
                          type="checkbox"
                          checked={rule.canReceiveUdyam}
                          onChange={() => toggleService(emp.id, 'udyam')}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>

                      <td>
                        <input
                          type="checkbox"
                          checked={rule.canReceiveGst}
                          onChange={() => toggleService(emp.id, 'gst')}
                          style={{ cursor: 'pointer' }}
                        />
                      </td>

                      <td>
                        <Badge
                          variant={
                            rule.availability === 'online'
                              ? 'success'
                              : rule.availability === 'busy'
                                ? 'warning'
                                : 'neutral'
                          }
                          size="sm"
                        >
                          {rule.availability}
                        </Badge>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Right: Assignment Simulation & Fallback Handling */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Assignment Preview */}
        <Card>
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: 8,
            }}
          >
            Assignment Engine Preview
          </div>

          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>
            Incoming Udyam Application
          </div>

          <p
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
              marginBottom: 14,
            }}
          >
            When a new applicant passes Udyam qualification on WhatsApp, TAXLA
            computes the target officer using current active capacity:
          </p>

          {simulatedAssignee ? (
            <div
              style={{
                padding: 14,
                background: 'var(--orange-tint)',
                border: '1px solid var(--orange-border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--orange-deep)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                Target Assignee
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginTop: 8,
                }}
              >
                <Avatar
                  initials={simulatedAssignee.emp.initials}
                  size={36}
                />

                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    {simulatedAssignee.emp.name}
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {simulatedAssignee.emp.role}
                  </div>
                </div>
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-secondary)',
                  marginTop: 10,
                  borderTop: '1px solid var(--orange-border)',
                  paddingTop: 8,
                }}
              >
                Current load: {simulatedAssignee.currentLoad} applications
                (Lowest queue in MSME group).
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: 12,
                background: 'var(--error-bg)',
                border: '1px solid var(--error-border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--error)',
                fontSize: 12,
              }}
            >
              No eligible officers online for MSME! Fallback policy will
              trigger.
            </div>
          )}
        </Card>

        {/* Fallback Configuration */}
        <Card>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 8,
            }}
          >
            <ShieldAlert size={16} style={{ color: 'var(--warning)' }} />

            <h4 style={{ fontSize: 13, fontWeight: 600 }}>
              Fallback State When Team is Full
            </h4>
          </div>

          <p
            style={{
              fontSize: 12,
              color: 'var(--text-secondary)',
              marginBottom: 12,
            }}
          >
            If all certified officers reach max capacity or are offline, route
            to the designated senior escalation queue:
          </p>

          <select
            className="select"
            value={fallbackEmp}
            onChange={(e) => setFallbackEmp(Number(e.target.value))}
            style={{ width: '100%', fontSize: 12 }}
          >
            {employees.length === 0 ? (
              <option value={0}>No Officers Configured</option>
            ) : (
              employees.map((e) => (
                <option key={e.id} value={e.id}>
                  Escalate to {e.name} ({e.role})
                </option>
              ))
            )}
          </select>

          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              marginTop: 8,
            }}
          >
            Application will be flagged as{' '}
            <code>Priority: Urgent Queue</code> in Review Queue.
          </div>
        </Card>
      </div>
    </div>
  );
}
