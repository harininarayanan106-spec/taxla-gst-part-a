import { createContext, useContext } from 'react';
import '@/styles/docextract.css';

/** Display-only provenance for a form field (keyed by the field's label, like FieldIssuesContext). */
export interface FieldSourceInfo {
  text: string;
  title: string;
  attention: boolean;
}

export interface FieldSourceContextValue {
  byLabel: Record<string, FieldSourceInfo>;
  open?: (label: string) => void;
}

export const FieldSourceContext = createContext<FieldSourceContextValue>({ byLabel: {} });

export function useFieldSource(label: string): { info?: FieldSourceInfo; open?: (label: string) => void } {
  const ctx = useContext(FieldSourceContext);
  return { info: ctx.byLabel[label], open: ctx.open };
}
