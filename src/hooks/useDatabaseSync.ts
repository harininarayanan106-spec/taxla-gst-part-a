import { useCallback, useEffect, useState } from 'react';
import { getLastSyncResult, syncDatabaseState, type SyncResult } from '@/data/mockData';

/**
 * Re-renders the component whenever shared customer/lead/application data changes,
 * and exposes the latest sync result (null while the first load is still running).
 * Detail pages need this: on a full page reload they render before the data arrives.
 */
export function useDatabaseSync(): { sync: SyncResult | null; retry: () => void } {
  const [, setVersion] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setVersion(v => v + 1);
    window.addEventListener('taxla-data-updated', handleUpdate);
    return () => window.removeEventListener('taxla-data-updated', handleUpdate);
  }, []);

  const retry = useCallback(() => {
    void syncDatabaseState();
  }, []);

  return { sync: getLastSyncResult(), retry };
}
