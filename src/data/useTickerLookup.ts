import { useEffect, useState } from 'react';
import { useData } from './DataProvider';
import { useMarket } from './useMarket';

export interface LookupResult {
  t: string;
  n: string;
  ex: string;
  last: number;
  ch: number;
  seed: number;
}

const seedFor = (s: string): number => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) || 1;

// Live "search any US stock by ticker": when connected and the query is a ticker
// not in the curated universe, fetch its real snapshot (+ name) to offer as a
// result. Returns null in demo mode or for non-ticker queries.
export function useTickerLookup(query: string): LookupResult | null {
  const { provider } = useData();
  const { universe } = useMarket();
  const [result, setResult] = useState<LookupResult | null>(null);

  useEffect(() => {
    const sym = query.trim().toUpperCase();
    const known = universe.some((u) => u.t === sym);
    if (!provider || known || !/^[A-Z][A-Z.]{0,5}$/.test(sym)) {
      setResult(null);
      return undefined;
    }
    let cancelled = false;
    const id = setTimeout(() => {
      Promise.all([provider.getSnapshot(sym), provider.getAsset(sym)])
        .then(([snap, asset]) => {
          if (cancelled) {
            return;
          }
          setResult(
            snap && snap.price > 0
              ? {
                  t: sym,
                  n: asset?.name ?? sym,
                  ex: asset?.exchange ?? '—',
                  last: snap.price,
                  ch: snap.changePct,
                  seed: seedFor(sym),
                }
              : null,
          );
        })
        .catch(() => {
          if (!cancelled) {
            setResult(null);
          }
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [provider, query, universe]);

  return result;
}
