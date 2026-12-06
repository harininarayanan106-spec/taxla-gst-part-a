import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

type ToastKind = 'success' | 'error';
interface ToastItem { id: number; message: string; kind: ToastKind }

// Tiny app-wide toast: call toast('Saved') anywhere; <ToastHost /> (mounted once in main.tsx) shows it.
let nextId = 1;
const listeners = new Set<(t: ToastItem) => void>();

export function toast(message: string, kind: ToastKind = 'success'): void {
  const item = { id: nextId++, message, kind };
  listeners.forEach(l => l(item));
}

export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const add = (t: ToastItem) => {
      setItems(cur => [...cur, t]);
      window.setTimeout(() => setItems(cur => cur.filter(x => x.id !== t.id)), 4000);
    };
    listeners.add(add);
    return () => { listeners.delete(add); };
  }, []);

  if (!items.length) return null;
  return (
    <div className="toast-stack" aria-live="polite">
      {items.map(t => (
        <div key={t.id} className={`toast toast-${t.kind}`} role="status">
          {t.kind === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{t.message}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setItems(cur => cur.filter(x => x.id !== t.id))}>
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
