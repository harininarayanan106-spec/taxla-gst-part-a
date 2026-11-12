
import { useState } from 'react';
import {
  X,
  Send,
  Smartphone,
  AlertTriangle,
} from 'lucide-react';
import { Button, Badge } from '../../components/ui';

export type MissingIssue = {
  id: number;
  type: 'field' | 'document' | 'conflict' | 'unreadable';
  title: string;
  reason: string;
  status: string;
  selected?: boolean;
};

export function RequestInformationDrawer({
  appRef,
  customerName,
  customerPhone,
  issues,
  onClose,
  onSuccess,
}: {
  appRef: string;
  customerName: string;
  customerPhone: string;
  issues: MissingIssue[];
  onClose: () => void;
  onSuccess: (sentMessage: string) => void;
}) {
  const selectedIssues = issues.filter((issue) => issue.selected);

  const [templateKey, setTemplateKey] = useState<string>(
    'missing_bank_and_investment'
  );

  const [customText, setCustomText] = useState<string>(
    `Hello ${customerName}! 👋

Regarding your MSME / Udyam Registration (Ref: *${appRef}*), our operations team is reviewing your application. We require 2 quick clarifications to complete your filing:

1. *Plant & Machinery Investment:* Total historical capital invested in equipment (₹)
2. *Previous Year Turnover:* Annual gross turnover from ITR / GST (₹)

👉 Simply reply directly here on WhatsApp with these figures, or send your audited statement. We will verify and proceed immediately!`
  );

  const [isSending, setIsSending] = useState<boolean>(false);

  const [deliveryStatus, setDeliveryStatus] = useState<
    'draft' | 'sent' | 'delivered'
  >('draft');

  const handleTemplateChange = (key: string) => {
    setTemplateKey(key);

    if (key === 'missing_bank_and_investment') {
      setCustomText(
        `Hello ${customerName}! 👋\n\nRegarding your MSME Registration (*${appRef}*), we need 2 details:\n1. Total Plant & Machinery Investment (₹)\n2. Previous Year Turnover (₹)\n\nPlease reply directly here on WhatsApp!`
      );
    } else if (key === 'unreadable_document') {
      setCustomText(
        `Hello ${customerName}! 👋\n\nRegarding your MSME application (*${appRef}*):\nThe bank proof scan received was slightly blurred. Could you please send a clear photo of your cancelled cheque or download an official PDF e-statement? Thank you!`
      );
    } else {
      setCustomText(
        `Hello ${customerName}!\n\nThis is regarding your statutory application *${appRef}* with AINCURU. Please provide the requested details at your earliest convenience.`
      );
    }
  };

  const handleSend = () => {
    setIsSending(true);

    setTimeout(() => {
      setIsSending(false);
      setDeliveryStatus('delivered');

      setTimeout(() => {
        onSuccess(customText);
      }, 700);
    }, 600);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--white)',
          width: '620px',
          maxWidth: '95vw',
          height: '100%',
          boxShadow: 'var(--shadow-lg)',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            background: 'var(--surface-1)',
          }}
        >
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Badge variant="orange" size="sm">
                Targeted Request
              </Badge>

              <span
                style={{
                  fontSize: 12,
                  color: 'var(--text-muted)',
                }}
              >
                {appRef}
              </span>
            </div>

            <h3
              style={{
                fontSize: 17,
                fontWeight: 700,
                marginTop: 4,
              }}
            >
              Request Missing Information from Customer
            </h3>

            <div
              style={{
                fontSize: 12,
                color: 'var(--text-secondary)',
                marginTop: 2,
              }}
            >
              Customer: <strong>{customerName}</strong> ({customerPhone}) ·
              Outbound via WhatsApp Business API
            </div>
          </div>

          <button
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Drawer Body */}
        <div
          style={{
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            flex: 1,
          }}
        >
          {/* Selected Outstanding Items */}
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                marginBottom: 8,
              }}
            >
              Selected Missing Items ({selectedIssues.length})
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              {selectedIssues.map((issue) => (
                <div
                  key={issue.id}
                  style={{
                    padding: '8px 12px',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <AlertTriangle
                      size={14}
                      style={{ color: 'var(--warning)' }}
                    />

                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {issue.title}
                    </span>
                  </div>

                  <span
                    style={{
                      fontSize: 11,
                      color: 'var(--text-muted)',
                    }}
                  >
                    {issue.reason}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Template Selector */}
          <div>
            <label
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: 6,
                display: 'block',
              }}
            >
              Select WhatsApp Statutory Message Template
            </label>

            <select
              className="select"
              value={templateKey}
              onChange={(event) =>
                handleTemplateChange(event.target.value)
              }
              style={{
                width: '100%',
                height: 36,
              }}
            >
              <option value="missing_bank_and_investment">
                Missing Investment & Turnover (Udyam Statutory)
              </option>

              <option value="unreadable_document">
                Unreadable / Blurry Document Scan Request
              </option>

              <option value="custom">
                Custom Formal Follow-up
              </option>
            </select>
          </div>

          {/* Editable Message Text */}
          <div>
            <label
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: 6,
                display: 'block',
              }}
            >
              Message Text (Editable)
            </label>

            <textarea
              className="input"
              rows={5}
              style={{
                width: '100%',
                fontSize: 12,
                lineHeight: 1.5,
                fontFamily: 'inherit',
              }}
              value={customText}
              onChange={(event) => setCustomText(event.target.value)}
            />
          </div>

          {/* Live Mobile WhatsApp Bubble Preview */}
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Smartphone size={14} />
              WhatsApp Customer Preview
            </div>

            <div
              style={{
                background: '#EFEAE2',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid #D8D0C6',
              }}
            >
              <div
                style={{
                  background: '#FFFFFF',
                  padding: '10px 14px',
                  borderRadius: '10px 10px 10px 2px',
                  fontSize: 12,
                  boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
                  whiteSpace: 'pre-line',
                  lineHeight: 1.45,
                }}
              >
                {customText}

                <div
                  style={{
                    fontSize: 9,
                    color: 'rgba(0,0,0,0.45)',
                    textAlign: 'right',
                    marginTop: 6,
                  }}
                >
                  Now · Outbound
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border)',
            background: 'var(--surface-1)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontSize: 12,
              color: 'var(--text-muted)',
            }}
          >
            Only unconfirmed items will be requested.
          </span>

          <div style={{ display: 'flex', gap: 10 }}>
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={isSending}
            >
              Cancel
            </Button>

            <Button
              variant="primary"
              icon={<Send size={14} />}
              onClick={handleSend}
              disabled={isSending}
            >
              {isSending
                ? 'Dispatching...'
                : deliveryStatus === 'delivered'
                  ? 'Delivered!'
                  : 'Send Request via WhatsApp'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
