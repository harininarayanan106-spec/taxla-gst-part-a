import { useState } from 'react';
import { Plus, ArrowUp, ArrowDown, CheckCircle2, Play, Smartphone } from 'lucide-react';
import { Card, Button, Badge } from '../../../../components/ui';
import { udyamQuestions, type QualificationQuestion } from '../../../../data/automationMockData';
import { TaxlaBotAvatar } from '../../../../components/BrandLogo';

export function QualificationBuilder() {
  const [selectedService, setSelectedService] = useState<'udyam' | 'gst'>('udyam');
  const [questions, setQuestions] = useState<QualificationQuestion[]>(udyamQuestions);
  const [activeQuestionId, setActiveQuestionId] = useState<string>(questions[0].id);
  const [previewStep, setPreviewStep] = useState<number>(0);
  const [userSimulatedAnswers, setUserSimulatedAnswers] = useState<Record<string, string>>({
    q1: 'yes',
    q2: 'yes',
    q3: 'services',
  });

  const activeQuestion = questions.find(q => q.id === activeQuestionId) || questions[0];

  const handleUpdateQuestion = (updated: Partial<QualificationQuestion>) => {
    setQuestions(prev => prev.map(q => (q.id === activeQuestion.id ? { ...q, ...updated } : q)));
  };

  const handleMove = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === questions.length - 1)) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const newQuestions = [...questions];
    const [moved] = newQuestions.splice(index, 1);
    newQuestions.splice(targetIndex, 0, moved);
    // re-number steps
    const renumbered = newQuestions.map((q, idx) => ({ ...q, stepNumber: idx + 1 }));
    setQuestions(renumbered);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Bar with Service Selector & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--white)', padding: '12px 16px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Active Service Flow:</span>
          <select
            className="select"
            style={{ width: 220, height: 34 }}
            value={selectedService}
            onChange={e => setSelectedService(e.target.value as any)}
          >
            <option value="udyam">MSME / Udyam Registration (4 Steps)</option>
            <option value="gst">GST Registration (Configuring)</option>
          </select>
          <Badge variant="success" size="sm">
            Service Specific Flow
          </Badge>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            icon={<Play size={14} />}
            onClick={() => {
              setPreviewStep(0);
              setUserSimulatedAnswers({});
            }}
          >
            Reset Simulator
          </Button>
          <Button variant="primary" size="sm">
            Save Flow Changes
          </Button>
        </div>
      </div>

      {/* 3 Main Regions Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 340px', gap: 18 }}>
        {/* Region 1: Question Sequence */}
        <Card pad={false}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 600 }}>Question Sequence</h3>
              <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>Drag or reorder steps</p>
            </div>
            <button className="btn btn-ghost btn-sm" title="Add question">
              <Plus size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {questions.map((q, idx) => {
              const isActive = q.id === activeQuestionId;
              return (
                <div
                  key={q.id}
                  onClick={() => setActiveQuestionId(q.id)}
                  style={{
                    padding: '12px 14px',
                    borderBottom: '1px solid var(--border)',
                    background: isActive ? 'var(--orange-tint)' : 'var(--white)',
                    borderLeft: isActive ? '3px solid var(--orange)' : '3px solid transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      background: isActive ? 'var(--orange)' : 'var(--surface-3)',
                      color: isActive ? 'var(--white)' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11,
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: isActive ? 600 : 500, color: 'var(--text-primary)' }} className="truncate">
                      {q.questionText}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
                      Type: {q.type.replace('_', ' ')} · {q.required ? 'Mandatory' : 'Optional'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <button
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', opacity: idx === 0 ? 0.3 : 1 }}
                      onClick={e => {
                        e.stopPropagation();
                        handleMove(idx, 'up');
                      }}
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', opacity: idx === questions.length - 1 ? 0.3 : 1 }}
                      onClick={e => {
                        e.stopPropagation();
                        handleMove(idx, 'down');
                      }}
                    >
                      <ArrowDown size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Region 2: Question Editor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Editing Question #{activeQuestion.stepNumber}</h3>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Configure prompts, response validation, and branch logic</span>
              </div>
              <Badge variant={activeQuestion.required ? 'orange' : 'neutral'}>
                {activeQuestion.required ? 'Mandatory Check' : 'Optional'}
              </Badge>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Question Text */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6, display: 'block' }}>
                  WhatsApp Question Prompt Text *
                </label>
                <textarea
                  className="input"
                  rows={3}
                  style={{ width: '100%', fontSize: 13, padding: 10, lineHeight: 1.4 }}
                  value={activeQuestion.questionText}
                  onChange={e => handleUpdateQuestion({ questionText: e.target.value })}
                />
              </div>

              {/* Type & Required Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6, display: 'block' }}>
                    Response Answer Type
                  </label>
                  <select
                    className="select"
                    value={activeQuestion.type}
                    onChange={e => handleUpdateQuestion({ type: e.target.value as any })}
                  >
                    <option value="yes_no">Yes / No (Boolean Quick Buttons)</option>
                    <option value="single_choice">Single Choice (List Selector)</option>
                    <option value="text">Freeform Text</option>
                    <option value="number">Numeric Input (Digits / Investment)</option>
                    <option value="multiple_choice">Multiple Choice (Checklist)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6, display: 'block' }}>
                    Disqualification Behaviour
                  </label>
                  <select
                    className="select"
                    value={activeQuestion.disqualificationMessage ? 'halt' : 'warn'}
                    onChange={e => {
                      if (e.target.value === 'halt') {
                        handleUpdateQuestion({ disqualificationMessage: 'Statutory prerequisite not met. Proceeding with offline advisory.' });
                      } else {
                        handleUpdateQuestion({ disqualificationMessage: undefined });
                      }
                    }}
                  >
                    <option value="halt">Halt & Suggest Advisory (Disqualify)</option>
                    <option value="warn">Warn Customer & Continue</option>
                  </select>
                </div>
              </div>

              {/* Options & Branching (if choice/yes-no) */}
              {activeQuestion.options && activeQuestion.options.length > 0 && (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, display: 'block' }}>
                    Configured Answers & Conditional Next Steps
                  </label>
                  <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    {activeQuestion.options.map((opt, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '10px 14px',
                          borderBottom: i < activeQuestion.options!.length - 1 ? '1px solid var(--border)' : 'none',
                          background: 'var(--surface-1)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <span style={{ fontSize: 12, fontWeight: 500, width: 140 }}>{opt.label}</span>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>If selected →</span>
                          <select
                            className="select"
                            style={{ height: 28, fontSize: 11, width: 180 }}
                            value={opt.isDisqualifying ? 'disqualify' : opt.nextQuestionId || 'next'}
                            onChange={e => {
                              const val = e.target.value;
                              const updatedOptions = [...activeQuestion.options!];
                              if (val === 'disqualify') {
                                updatedOptions[i] = { ...opt, isDisqualifying: true, nextQuestionId: undefined };
                              } else {
                                updatedOptions[i] = { ...opt, isDisqualifying: false, nextQuestionId: val };
                              }
                              handleUpdateQuestion({ options: updatedOptions });
                            }}
                          >
                            <option value="next">Continue to Next Question</option>
                            <option value="q2">Jump to Question #2</option>
                            <option value="q3">Jump to Question #3</option>
                            <option value="q4">Jump to Question #4</option>
                            <option value="disqualify">Halt / Trigger Advisory Flow</option>
                          </select>
                        </div>
                        {opt.isDisqualifying && (
                          <Badge variant="error" size="sm">
                            Disqualifying
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Help Text */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, display: 'block' }}>
                  Statutory Help / Compliance Explanation (Optional)
                </label>
                <input
                  className="input"
                  style={{ width: '100%', fontSize: 12 }}
                  placeholder="e.g. Mandatory per Notification S.O. 2119(E) dated 26.06.2020"
                  value={activeQuestion.helpText || ''}
                  onChange={e => handleUpdateQuestion({ helpText: e.target.value })}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Region 3: Live WhatsApp Conversation Preview */}
        <div>
          <div style={{ position: 'sticky', top: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600 }}>
                <Smartphone size={16} style={{ color: 'var(--orange)' }} />
                <span>Conversational Flow</span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Interactive Test</span>
            </div>

            {/* Phone Shell */}
            <div
              style={{
                background: '#EFEAE2',
                borderRadius: '20px',
                border: '6px solid #242424',
                boxShadow: 'var(--shadow-md)',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                minHeight: 520,
              }}
            >
              {/* WhatsApp Header */}
              <div style={{ background: '#075E54', color: '#FFFFFF', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <TaxlaBotAvatar size={30} style={{ border: '1px solid rgba(255,255,255,0.4)' }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>TAXLA Qualification Bot</div>
                  <div style={{ fontSize: 9, opacity: 0.85 }}>MSME / Udyam Flow · Automated</div>
                </div>
              </div>

              {/* Messages Stream */}
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10, flex: 1, overflowY: 'auto' }}>
                {questions.slice(0, previewStep + 1).map((q, idx) => {
                  const simulatedAnswer = userSimulatedAnswers[q.id];
                  return (
                    <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {/* Bot Question Bubble */}
                      <div style={{ alignSelf: 'flex-start', maxWidth: '92%' }}>
                        <div style={{ background: '#FFFFFF', padding: '8px 10px', borderRadius: '8px 8px 8px 2px', fontSize: 11, boxShadow: '0 1px 1px rgba(0,0,0,0.1)', lineHeight: 1.4 }}>
                          <div style={{ fontWeight: 600, color: 'var(--orange-deep)', marginBottom: 2 }}>
                            Question {idx + 1} of {questions.length}
                          </div>
                          <div>{q.questionText}</div>
                          {q.helpText && <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>ℹ️ {q.helpText}</div>}

                          {/* Quick action buttons if unanswered */}
                          {!simulatedAnswer && q.options && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
                              {q.options.map((opt, oi) => (
                                <button
                                  key={oi}
                                  onClick={() => {
                                    setUserSimulatedAnswers(prev => ({ ...prev, [q.id]: opt.value }));
                                    if (idx < questions.length - 1) {
                                      setPreviewStep(idx + 1);
                                    }
                                  }}
                                  style={{
                                    padding: '6px 8px',
                                    background: '#F7F5F2',
                                    border: '1px solid #D8D0C6',
                                    borderRadius: '6px',
                                    fontSize: 10,
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                  }}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          )}
                          <div style={{ fontSize: 9, color: 'rgba(0,0,0,0.45)', textAlign: 'right', marginTop: 4 }}>14:3{idx + 1}</div>
                        </div>
                      </div>

                      {/* Customer Simulated Answer Bubble */}
                      {simulatedAnswer && (
                        <div style={{ alignSelf: 'flex-end', maxWidth: '82%' }}>
                          <div style={{ background: '#DCF8C6', padding: '6px 10px', borderRadius: '8px 8px 2px 8px', fontSize: 11, boxShadow: '0 1px 1px rgba(0,0,0,0.1)' }}>
                            {q.options?.find(o => o.value === simulatedAnswer)?.label || simulatedAnswer}
                            <div style={{ fontSize: 9, color: 'rgba(0,0,0,0.45)', textAlign: 'right', marginTop: 2 }}>14:3{idx + 1} · ✓✓</div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Qualification Completion State */}
                {previewStep >= questions.length - 1 && userSimulatedAnswers['q4'] && (
                  <div style={{ alignSelf: 'flex-start', maxWidth: '94%' }}>
                    <div style={{ background: '#E6F4EE', border: '1px solid #B8DEC9', padding: '8px 10px', borderRadius: '8px', fontSize: 11, color: '#218653' }}>
                      <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> All Qualification Checks Passed!
                      </div>
                      <div style={{ marginTop: 4, fontSize: 10, color: '#333' }}>
                        Triggering: Lead Creation → Application TX-2026-0155 → Priya Sharma Assignment → WhatsApp Requirement Link Dispatch.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
