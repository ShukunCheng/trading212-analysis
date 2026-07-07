import { useEffect, useState } from 'react';
import type { StockSnapshot } from '../core/market/provider';
import { useData } from './DataProvider';

/**
 * Live snapshot (real price, day change, today's OHLCV) for a symbol, or null in
 * demo mode / on failure — callers then fall back to fixtures and show "—".
 */
export function useStockSnapshot(symbol: string): StockSnapshot | null {
  const { provider, snapshots } = useData();
  const [snap, setSnap] = useState<StockSnapshot | null>(snapshots[symbol] ?? null);

  useEffect(() => {
    if (!provider) {
      setSnap(null);
      return undefined;
    }
    setSnap(snapshots[symbol] ?? null);
    let cancelled = false;
    provider
      .getSnapshot(symbol)
      .then((s) => {
        if (!cancelled && s) {
          setSnap(s);
        }
      })
      .catch(() => {
        /* keep cached/null */
      });
    return () => {
      cancelled = true;
    };
  }, [provider, symbol, snapshots]);

  return snap;
}
