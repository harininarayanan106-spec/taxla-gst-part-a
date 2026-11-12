
import { useState } from 'react';
import { Smartphone, Plus, Edit2, ArrowUpDown } from 'lucide-react';
import { Card, Button, Badge } from '../../../../components/ui';
import {
  serviceMenuOptions,
  type ServiceMenuOption,
} from '../../../../data/automationMockData';
import { TaxlaBotAvatar } from '../../../../components/BrandLogo';

export function ServiceMenuConfig() {
  const [options, setOptions] =
    useState<ServiceMenuOption[]>(serviceMenuOptions);

  const [selectedOptionId, setSelectedOptionId] =
    useState<number>(options[0].id);

  const [welcomeText, setWelcomeText] = useState(
    'Welcome to AINCURU Statutory Services! 🇮🇳\nWe assist businesses with certified MSME / Udyam registration, GST, and corporate statutory licenses with zero paperwork hassle.\n\nPlease select the service you wish to proceed with:'
  );

  const [isEditingWelcome, setIsEditingWelcome] = useState(false);

  const [selectedMobileOption, setSelectedMobileOption] =
    useState<string>('udyam');

  const selectedOpt =
    options.find((o) => o.id === selectedOptionId) || options[0];

  const handleToggleStatus = (id: number) => {
    setOptions((prev) =>
      prev.map((opt) => {
        if (opt.id === id) {
          return {
            ...opt,
            status:
              opt.status === 'available'
                ? 'planned'
                : opt.status === 'planned'
                  ? 'disabled'
                  : 'available',
          };
        }

        return opt;
      })
    );
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: 24,
      }}
    >
      {/* Left: Configuration Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Welcome Message Configuration */}
        <Card>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: 12,
            }}
          >
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>
                Automated Greeting & Header
              </h3>

              <p
                style={{
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  marginTop: 2,
                }}
              >
                The first response sent automatically when a new or returning
                customer contacts TAXLA on WhatsApp.
              </p>
            </div>

            <Button
              variant={isEditingWelcome ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setIsEditingWelcome(!isEditingWelcome)}
              icon={<Edit2 size={14} />}
            >
              {isEditingWelcome ? 'Done Editing' : 'Edit Greeting'}
            </Button>
          </div>

          {isEditingWelcome ? (
            <textarea
              className="input"
              rows={4}
              style={{
                width: '100%',
                fontFamily: 'inherit',
                fontSize: 13,
                padding: 12,
                lineHeight: 1.5,
              }}
              value={welcomeText}
              onChange={(e) => setWelcomeText(e.target.value)}
            />
          ) : (
            <div
              style={{
                padding: '12px 16px',
                background: 'var(--surface-2)',
                borderRadius: 'var(--radius-md)',
                fontSize: 13,
                whiteSpace: 'pre-line',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
              }}
            >
              {welcomeText}
            </div>
          )}
        </Card>

        {/* Configured Service Options */}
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
                Configured Service Options
              </h3>

              <p
                style={{
                  fontSize: 13,
                  color: 'var(--text-secondary)',
                  marginTop: 2,
                }}
              >
                Planned services are visually distinguished and collect
                pre-launch enquiries.
              </p>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={<Plus size={14} />}
            >
              Add Service Option
            </Button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {options.map((opt, idx) => {
              const isSelected = opt.id === selectedOptionId;

              return (
                <div
                  key={opt.id}
                  onClick={() => {
                    setSelectedOptionId(opt.id);
                    setSelectedMobileOption(opt.code);
                  }}
                  style={{
                    padding: '14px 20px',
                    borderBottom: '1px solid var(--border)',
                    background: isSelected
                      ? 'var(--orange-tint)'
                      : 'var(--white)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    cursor: 'pointer',
                    transition: 'background 0.15s ease',
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background:
                        opt.status === 'available'
                          ? 'var(--orange-tint-strong)'
                          : 'var(--surface-3)',
                      color:
                        opt.status === 'available'
                          ? 'var(--orange-deep)'
                          : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {idx + 1}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                        }}
                      >
                        {opt.title}
                      </span>

                      {opt.status === 'available' ? (
                        <Badge variant="success" size="sm">
                          Active & Automated
                        </Badge>
                      ) : opt.status === 'planned' ? (
                        <Badge variant="warning" size="sm">
                          Planned Service
                        </Badge>
                      ) : (
                        <Badge variant="neutral" size="sm">
                          Disabled
                        </Badge>
                      )}
                    </div>

                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        marginTop: 2,
                      }}
                    >
                      {opt.subtitle}
                    </div>

                    <div
                      style={{
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        marginTop: 4,
                      }}
                    >
                      Keywords: {opt.triggerKeywords.join(', ')}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 6,
                      alignItems: 'center',
                    }}
                  >
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleStatus(opt.id);
                      }}
                      title="Toggle availability state"
                    >
                      Cycle Status
                    </button>

                    <ArrowUpDown
                      size={14}
                      style={{ color: 'var(--text-muted)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Selected Option Detail Editor */}
        <Card>
          <h4
            style={{
              fontSize: 14,
              fontWeight: 600,
              marginBottom: 12,
            }}
          >
            Option Configuration: {selectedOpt.title}
          </h4>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 16,
            }}
          >
            <div>
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  display: 'block',
                  marginBottom: 4,
                }}
              >
                Menu Display Label
              </label>

              <input
                className="input"
                value={selectedOpt.title}
                onChange={(e) => {
                  const val = e.target.value;

                  setOptions((prev) =>
                    prev.map((o) =>
                      o.id === selectedOpt.id
                        ? { ...o, title: val }
                        : o
                    )
                  );
                }}
              />
            </div>

            <div>
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                  display: 'block',
                  marginBottom: 4,
                }}
              >
                Sub-description (WhatsApp list row)
              </label>

              <input
                className="input"
                value={selectedOpt.subtitle}
                onChange={(e) => {
                  const val = e.target.value;

                  setOptions((prev) =>
                    prev.map((o) =>
                      o.id === selectedOpt.id
                        ? { ...o, subtitle: val }
                        : o
                    )
                  );
                }}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              display: 'flex',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Status:
            </span>

            <span style={{ fontSize: 13, fontWeight: 500 }}>
              {selectedOpt.status === 'available'
                ? 'Available (Triggers Qualification)'
                : 'Planned (Captures Lead Only)'}
            </span>
          </div>
        </Card>
      </div>

      {/* Right: Live WhatsApp Phone Simulator */}
      <div>
        <div style={{ position: 'sticky', top: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              <Smartphone size={16} style={{ color: 'var(--orange)' }} />
              <span>WhatsApp Live Preview</span>
            </div>

            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Customer View
            </span>
          </div>

          {/* Phone Shell */}
          <div
            style={{
              background: '#EFEAE2',
              borderRadius: '24px',
              border: '8px solid #242424',
              boxShadow: 'var(--shadow-lg)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              minHeight: 520,
            }}
          >
            {/* Phone Top Bar */}
            <div
              style={{
                background: '#075E54',
                color: '#FFFFFF',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <TaxlaBotAvatar
                size={34}
                style={{ border: '1.5px solid #25D366' }}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>
                  TAXLA by AINCURU
                </div>

                <div style={{ fontSize: 10, opacity: 0.85 }}>
                  Verified Business Account · Online
                </div>
              </div>
            </div>

            {/* Chat Body */}
            <div
              style={{
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                flex: 1,
              }}
            >
              {/* Customer Initial Message */}
              <div style={{ alignSelf: 'flex-end', maxWidth: '82%' }}>
                <div
                  style={{
                    background: '#DCF8C6',
                    padding: '8px 12px',
                    borderRadius: '10px 10px 2px 10px',
                    fontSize: 12,
                    boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
                  }}
                >
                  Hi, I want to register my business in India

                  <div
                    style={{
                      fontSize: 9,
                      color: 'rgba(0,0,0,0.45)',
                      textAlign: 'right',
                      marginTop: 2,
                    }}
                  >
                    14:30 · ✓✓
                  </div>
                </div>
              </div>

              {/* Bot Automated Menu Response */}
              <div style={{ alignSelf: 'flex-start', maxWidth: '92%' }}>
                <div
                  style={{
                    background: '#FFFFFF',
                    padding: '10px 12px',
                    borderRadius: '10px 10px 10px 2px',
                    fontSize: 12,
                    boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
                    lineHeight: 1.45,
                  }}
                >
                  <div style={{ whiteSpace: 'pre-line', marginBottom: 10 }}>
                    {welcomeText}
                  </div>

                  {/* Interactive Buttons / Options in WhatsApp */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      marginTop: 8,
                    }}
                  >
                    {options.map((opt) => {
                      const isChosen = selectedMobileOption === opt.code;

                      return (
                        <button
                          key={opt.id}
                          onClick={() => setSelectedMobileOption(opt.code)}
                          style={{
                            padding: '8px 10px',
                            background: isChosen
                              ? 'var(--orange-tint)'
                              : '#F7F5F2',
                            border: isChosen
                              ? '1px solid var(--orange)'
                              : '1px solid #E2DCD5',
                            borderRadius: '8px',
                            textAlign: 'left',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <div>
                            <div
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                color: isChosen
                                  ? 'var(--orange-deep)'
                                  : '#242424',
                              }}
                            >
                              {opt.title}
                            </div>

                            <div style={{ fontSize: 10, color: '#686868' }}>
                              {opt.subtitle}
                            </div>
                          </div>

                          {opt.status === 'available' ? (
                            <span
                              style={{
                                fontSize: 9,
                                padding: '2px 6px',
                                background: '#E6F4EE',
                                color: '#218653',
                                borderRadius: 4,
                                fontWeight: 500,
                              }}
                            >
                              Instant
                            </span>
                          ) : (
                            <span
                              style={{
                                fontSize: 9,
                                padding: '2px 6px',
                                background: '#FBF3E0',
                                color: '#B7791F',
                                borderRadius: 4,
                                fontWeight: 500,
                              }}
                            >
                              Waitlist
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    style={{
                      fontSize: 9,
                      color: 'rgba(0,0,0,0.45)',
                      textAlign: 'right',
                      marginTop: 8,
                    }}
                  >
                    14:31
                  </div>
                </div>
              </div>

              {/* Customer Selected Option Simulation */}
              <div style={{ alignSelf: 'flex-end', maxWidth: '82%' }}>
                <div
                  style={{
                    background: '#DCF8C6',
                    padding: '8px 12px',
                    borderRadius: '10px 10px 2px 10px',
                    fontSize: 12,
                    boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
                  }}
                >
                  Selected:{' '}
                  {options.find((o) => o.code === selectedMobileOption)
                    ?.title || '1. MSME / Udyam Registration'}

                  <div
                    style={{
                      fontSize: 9,
                      color: 'rgba(0,0,0,0.45)',
                      textAlign: 'right',
                      marginTop: 2,
                    }}
                  >
                    14:31 · ✓✓
                  </div>
                </div>
              </div>

              {/* Bot Next Step Confirmation */}
              <div style={{ alignSelf: 'flex-start', maxWidth: '92%' }}>
                <div
                  style={{
                    background: '#FFFFFF',
                    padding: '8px 12px',
                    borderRadius: '10px 10px 10px 2px',
                    fontSize: 12,
                    boxShadow: '0 1px 1px rgba(0,0,0,0.1)',
                  }}
                >
                  {selectedMobileOption === 'udyam' ? (
                    <div>
                      <span
                        style={{
                          fontWeight: 600,
                          color: 'var(--orange-deep)',
                        }}
                      >
                        MSME Qualification Initiated:
                      </span>

                      <p
                        style={{
                          marginTop: 4,
                          fontSize: 11,
                          color: '#444',
                        }}
                      >
                        Starting 4 quick statutory qualification checks
                        (Aadhaar OTP, PAN validity, business activity)...
                      </p>
                    </div>
                  ) : (
                    <div>
                      <span
                        style={{
                          fontWeight: 600,
                          color: 'var(--warning)',
                        }}
                      >
                        Planned Service Notice:
                      </span>

                      <p
                        style={{
                          marginTop: 4,
                          fontSize: 11,
                          color: '#444',
                        }}
                      >
                        Thank you for your interest! An AINCURU specialist
                        will contact you shortly regarding GST registration
                        timelines.
                      </p>
                    </div>
                  )}

                  <div
                    style={{
                      fontSize: 9,
                      color: 'rgba(0,0,0,0.45)',
                      textAlign: 'right',
                      marginTop: 4,
                    }}
                  >
                    14:32
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
