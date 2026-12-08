import { type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { InlineAlert } from './InlineAlert';

export interface RecordFallbackProps {
  /** False until the first data load has finished. */
  loaded: boolean;
  /** The load error for this kind of record, if the last load failed. */
  error?: unknown;
  /** Lower-case record name for messages, e.g. "application". */
  noun: string;
  onRetry: () => void;
  /** Shown only once loading succeeded and the record really doesn't exist. */
  notFound: ReactNode;
}

/** What a detail page shows while its record is missing: loading, load error, or not found. */
export function RecordFallback({ loaded, error, noun, onRetry, notFound }: RecordFallbackProps) {
  if (!loaded) {
    return (
      <div role="status" style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)', fontSize: 14 }}>
        Loading {noun}…
      </div>
    );
  }

  if (error) {
    return (
      <InlineAlert
        action={
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={onRetry}>
            Retry
          </Button>
        }
      >
        Couldn't load this {noun}. Check your connection and try again.
      </InlineAlert>
    );
  }

  return <>{notFound}</>;
}
