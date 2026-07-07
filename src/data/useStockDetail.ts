import { useEffect, useState } from 'react';
import type { AssetInfo, StockSnapshot } from '../core/market/provider';
import type { UniverseItem } from '../core/market/schemas';
import { useData } from './DataProvider';
import { useMarket } from './useMarket';
import { useStockSnapshot } from './useStockSnapshot';

const seedFor = (s: string): number => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) || 1;

export interface StockDetailData {
  stock: UniverseItem | null;
  snapshot: StockSnapshot | null;
  loading: boolean;
}

// Resolve a ticker for the detail page: a curated universe item if known,
// otherwise (live) a stock built from its real Alpaca snapshot + asset name.
// `snapshot` carries real OHLCV for the key stats. In demo mode, unknown tickers
// resolve to null (not found).
export function useStockDetail(ticker: string): StockDetailData {
  const { universe } = useMarket();
  const { provider } = useData();
  const fixture = universe.find((u) => u.t === ticker);
  const snapshot = useStockSnapshot(ticker);
  const [asset, setAsset] = useState<AssetInfo | null>(null);

  useEffect(() => {
    if (fixture || !provider) {
      setAsset(null);
      return undefined;
    }
    let cancelled = false;
    provider
      .getAsset(ticker)
      .then((a) => {
        if (!cancelled) {
          setAsset(a);
        }
      })
      .catch(() => {
        /* no name available */
      });
    return () => {
      cancelled = true;
    };
  }, [fixture, provider, ticker]);

  if (fixture) {
    return { stock: fixture, snapshot, loading: false };
  }
  if (snapshot) {
    return {
      stock: {
        t: ticker,
        n: asset?.name ?? ticker,
        ex: asset?.exchange ?? '—',
        sector: '—',
        last: snapshot.price,
        ch: snapshot.changePct,
        cap: '—',
        seed: seedFor(ticker),
      },
      snapshot,
      loading: false,
    };
  }
  return { stock: null, snapshot: null, loading: provider !== null };
}
