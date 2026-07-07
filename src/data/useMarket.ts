import { useMemo } from 'react';
import type { MarketIndex, Trade, UniverseItem } from '../core/market/schemas';
import { useData } from './DataProvider';

export interface MarketData {
  universe: readonly UniverseItem[];
  indices: readonly MarketIndex[];
  trades: Record<string, Trade[]>;
}

export function useMarket(): MarketData {
  const d = useData();
  const universe = useMemo(
    () =>
      d.universe.map((u) => {
        const tick = d.quotes[u.t];
        const snap = d.snapshots[u.t];
        const last = tick ?? snap?.price ?? u.last;
        const ch = snap ? snap.changePct : u.ch;
        return last === u.last && ch === u.ch ? u : { ...u, last, ch };
      }),
    [d.universe, d.snapshots, d.quotes],
  );
  return { universe, indices: d.indices, trades: d.trades };
}

/** Look up a single instrument from the universe (with any live data applied). */
export function useStock(ticker: string): UniverseItem | undefined {
  const { universe } = useMarket();
  return universe.find((s) => s.t === ticker);
}
