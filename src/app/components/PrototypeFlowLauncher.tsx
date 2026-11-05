import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ChevronUp,
  Smartphone, FileText, Globe, GitCompare, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ENABLE_WHATSAPP, ENABLE_PROCESSING_QUEUE } from '@/config/features';

export type PrototypeFlowDef = {
  id: number;
  title: string;
  badge: string;
  description: string;
  targetRoute: string;
  icon: any;
};

export const prototypeFlows: PrototypeFlowDef[] = [
  ...(ENABLE_WHATSAPP
    ? [
        {
          id: 1,
          title: 'Flow 1: WhatsApp to Automatic CRM Creation',
          badge: 'Sales & CRM',
          description:
            'Customer WhatsApp greeting → Service selection → Qualification Q&A → Lead & App auto-created → Officer assigned → Link dispatched.',
          targetRoute: '/inbox',
          icon: Smartphone,
        },
      ]
    : []),
  ...(ENABLE_PROCESSING_QUEUE
    ? [
        {
          id: 2,
          title: 'Flow 2: Document-First Intake & OCR Auto-Fill',
          badge: 'Document Intelligence',
          description:
            'Customer drops PDF files on WhatsApp → Processing Queue → Classification → Split-screen OCR Intelligence → Canonical Form Auto-Fill.',
          targetRoute: '/documents/queue',
          icon: FileText,
        },
      ]
    : []),
  {
    id: 3,
    title: 'Flow 3: Form-First Customer Portal with Dual Choice',
    badge: 'Customer Portal',
    description: 'Public requirement link with dual options: "Complete form online" vs "Drop documents on WhatsApp" + pre-filled review.',
    targetRoute: '/public/requirements/tok-pooja-88',
    icon: Globe,
  },
  {
    id: 4,
    title: 'Flow 4: Discrepancy & Conflict Resolution',
    badge: 'Statutory Verification',
    description: 'Auto-Fill Review → Conflict indicator → Side-by-side Field Source Comparison drawer → Audited candidate selection.',
    targetRoute: '/applications/a3/auto-fill-review',
    icon: GitCompare,
  },
  {
    id: 5,
    title: 'Flow 5: Missing Information Request via WhatsApp',
    badge: 'Communication',
    description: 'Missing Info Workspace → Select outstanding statutory items → Request Drawer → Live WhatsApp preview → Outbound dispatch.',
    targetRoute: '/applications/a3/missing-info',
    icon: AlertTriangle,
  },
  {
    id: 6,
    title: 'Flow 6: Employee Review & Approved Snapshot',
    badge: 'Compliance & Audit',
    description: 'Deterministic validation → Mandatory blocker resolution → Evidence checklist → Data approval & immutable snapshot creation.',
    targetRoute: '/review',
    icon: ShieldCheck,
  },
];

export function PrototypeFlowLauncher() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        zIndex: 9999,
        fontFamily: 'var(--sans)',
      }}
    >
      {isOpen ? (
        <div
          style={{
            background: 'var(--white)',
            borderRadius: 'var(--radius-xl)',
            width: '440px',
            maxWidth: '92vw',
            boxShadow: 'var(--shadow-lg)',
            border: '2px solid var(--orange)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '12px 16px',
              background: 'var(--orange-tint)',
              borderBottom: '1px solid var(--orange-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BrandLogo variant="square" height={26} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--orange-deep)' }}>
                  TAXLA Interactive Prototype Journeys
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                  6 Connected Statutory Flows (AINCURU Master Specification)
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-muted)',
                padding: 4,
              }}
            >
              ✕
            </button>
          </div>

          {/* Flows List */}
          <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px' }}>
            {prototypeFlows.map(flow => {
              const Icon = flow.icon;
              const isCurrent = location.pathname.startsWith(flow.targetRoute);
              return (
                <div
                  key={flow.id}
                  onClick={() => {
                    navigate(flow.targetRoute);
                    setIsOpen(false);
                  }}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: isCurrent ? '1px solid var(--orange)' : '1px solid transparent',
                    background: isCurrent ? 'var(--orange-tint)' : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    marginBottom: 4,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: isCurrent ? 'var(--orange)' : 'var(--surface-3)',
                      color: isCurrent ? 'var(--white)' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    <Icon size={14} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {flow.title}
                      </span>
                      <span style={{ fontSize: 9, padding: '1px 5px', background: 'var(--surface-2)', borderRadius: 3, color: 'var(--text-muted)' }}>
                        {flow.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2, lineHeight: 1.35 }}>
                      {flow.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            background: '#040404',
            color: 'var(--white)',
            border: '1.5px solid var(--orange)',
            borderRadius: '9999px',
            fontWeight: 700,
            fontSize: 13,
            boxShadow: 'var(--shadow-lg)',
            cursor: 'pointer',
            transition: 'transform 0.15s ease, background 0.15s ease',
          }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <BrandLogo variant="square" height={22} style={{ borderRadius: 4 }} />
          <span>TAXLA Prototype Flows (1–6)</span>
          <ChevronUp size={14} style={{ color: 'var(--orange)' }} />
        </button>
      )}
    </div>
  );
}
