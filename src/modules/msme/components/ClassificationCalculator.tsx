import { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Card, Badge, Button } from '@/components';
import { udyamService, type ClassificationResult } from '@/services/api/ops.service';

const fmtCr = (inr: string) => `₹${(Number(inr) / 1e7).toLocaleString('en-IN', { maximumFractionDigits: 2 })} cr`;

/** MSME classification (investment + turnover, exports excluded) using the server's effective-dated thresholds. */
export function ClassificationCalculator() {
  const [investment, setInvestment] = useState('');
  const [turnover, setTurnover] = useState('');
  const [exports, setExports] = useState('');
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setError(null);
    try {
      setResult(await udyamService.classify(investment, turnover, exports || '0'));
    } catch (e: any) {
      setResult(null);
      setError(e?.message || 'Could not classify');
    }
  };

  const variant = result?.category === 'not_eligible' ? 'error' : result ? 'success' : 'neutral';

  return (
    <Card>
      <h3 style={{ fontSize: 15, marginBottom: 4, display: 'flex', gap: 8, alignItems: 'center' }}><Calculator size={16} /> MSME classification</h3>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>Accepts rupees or shorthand like "2.5 cr" / "50 lakh". Export turnover is excluded.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
        <input className="input" placeholder="Investment (P&M / equipment)" value={investment} onChange={e => setInvestment(e.target.value)} />
        <input className="input" placeholder="Total turnover" value={turnover} onChange={e => setTurnover(e.target.value)} />
        <input className="input" placeholder="Export turnover (optional)" value={exports} onChange={e => setExports(e.target.value)} />
      </div>
      <Button variant="primary" size="sm" style={{ marginTop: 10 }} onClick={run} disabled={!investment || !turnover}>Classify</Button>
      {error && <div style={{ color: 'var(--error)', fontSize: 12, marginTop: 8 }}>{error}</div>}
      {result && (
        <div style={{ marginTop: 12 }}>
          <Badge variant={variant}>{result.category === 'not_eligible' ? 'Not eligible' : result.category.toUpperCase()}</Badge>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 8 }}>
            by investment: {result.by_investment} · by turnover: {result.by_turnover} (higher applies)
          </span>
          <table className="table" style={{ marginTop: 8, fontSize: 12 }}>
            <thead><tr><th>Category</th><th>Max investment</th><th>Max turnover</th></tr></thead>
            <tbody>
              {Object.entries(result.thresholds).map(([cat, t]) => (
                <tr key={cat} style={{ fontWeight: cat === result.category ? 600 : 400 }}>
                  <td style={{ textTransform: 'capitalize' }}>{cat}</td><td>{fmtCr(t.max_investment_inr)}</td><td>{fmtCr(t.max_turnover_inr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {result.warnings.map(w => <div key={w} style={{ fontSize: 12, color: 'var(--warning)', marginTop: 4 }}>⚠ {w}</div>)}
        </div>
      )}
    </Card>
  );
}
