import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Card, Badge, Button } from '@/components';
import { udyamService, type ClassificationResult } from '@/services/api/ops.service';

const fmtCr = (inr: string) => `₹${(Number(inr) / 1e7).toLocaleString('en-IN', { maximumFractionDigits: 2 })} cr`;

const LABEL: Record<string, string> = { micro: 'Micro', small: 'Small', medium: 'Medium', not_eligible: 'Not eligible' };

/** MSME classification (investment + turnover, exports excluded) using the server's effective-dated thresholds. */
export function ClassificationCalculator() {
  const [investment, setInvestment] = useState('');
  const [turnover, setTurnover] = useState('');
  const [exports, setExports] = useState('');
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setError(null);
    setBusy(true);
    try {
      setResult(await udyamService.classify(investment, turnover, exports || '0'));
    } catch (e: any) {
      setResult(null);
      setError(e?.message || 'Could not classify');
    } finally {
      setBusy(false);
    }
  };

  const variant = result?.category === 'not_eligible' ? 'error' : result ? 'success' : 'neutral';
  const limits = result ? result.thresholds[result.category] : undefined;

  return (
    <Card>
      <div className="calc-row">
        <div className="calc-title">
          <Calculator size={18} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>MSME category calculator</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Type amounts like "2.5 cr" or "50 lakh"</div>
          </div>
        </div>
        <input className="input" placeholder="Investment (machinery)" value={investment} onChange={e => setInvestment(e.target.value)} />
        <input className="input" placeholder="Total turnover" value={turnover} onChange={e => setTurnover(e.target.value)} />
        <input className="input" placeholder="Export turnover (optional)" value={exports} onChange={e => setExports(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && investment && turnover && run()} />
        <Button variant="primary" onClick={run} disabled={!investment || !turnover || busy}>
          {busy ? 'Checking…' : 'Find category'}
        </Button>
      </div>

      {error && <div style={{ color: 'var(--error)', fontSize: 13, marginTop: 10 }}>{error}</div>}
      {result && (
        <div className="calc-result">
          <Badge variant={variant}>{LABEL[result.category] ?? result.category}</Badge>
          <span>
            By investment: <strong>{LABEL[result.by_investment] ?? result.by_investment}</strong> · by turnover:{' '}
            <strong>{LABEL[result.by_turnover] ?? result.by_turnover}</strong> — the higher one applies.
            {limits && <> Limit: {fmtCr(limits.max_investment_inr)} investment, {fmtCr(limits.max_turnover_inr)} turnover.</>}
          </span>
          {result.warnings.map(w => <div key={w} style={{ width: '100%', fontSize: 12, color: 'var(--warning)' }}>⚠ {w}</div>)}
        </div>
      )}
    </Card>
  );
}
