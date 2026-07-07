import { useEffect, useState } from 'react';
import { useData } from './DataProvider';

/**
 * Live daily close prices for a symbol (from the market-data provider), or null
 * in demo mode / on failure — in which case charts fall back to a synthetic series.
 */
export function useCandles(symbol: string): number[] | null {
  const { provider } = useData();
  const [closes, setCloses] = useState<number[] | null>(null);

  useEffect(() => {
    if (!provider) {
      setCloses(null);
      return undefined;
    }
    let cancelled = false;
    provider
      .getCandles(symbol, { timeframe: '1Day', limit: 120 })
      .then((candles) => {
        if (!cancelled) {
          setCloses(candles.length > 0 ? candles.map((c) => c.c) : null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCloses(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [provider, symbol]);

  return closes;
}
