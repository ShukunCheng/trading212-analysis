import { useMemo } from 'react';
import type { StockSnapshot } from '../core/market/provider';
import type { Activity, Allocation, Holding, Portfolio } from '../core/portfolio/schemas';
import { useData } from './DataProvider';

export interface PortfolioData {
  holdings: readonly Holding[];
  portfolio: Portfolio;
  allocation: readonly Allocation[];
  activity: readonly Activity[];
}

// Overlay live data onto holdings: day-change from the Alpaca snapshot, and the
// last price from the live WebSocket tick when present (the broker price is the
// base). Recompute value + unrealized P/L.
function applyLive(
  holdings: readonly Holding[],
  snapshots: Record<string, StockSnapshot>,
  quotes: Record<string, number>,
): Holding[] {
  return holdings.map((h) => {
    const tick = quotes[h.t];
    const snap = snapshots[h.t];
    const last = tick ?? h.last;
    const ch = snap ? snap.changePct : h.ch;
    if (last === h.last && ch === h.ch) {
      return h;
    }
    const val = h.shares * last;
    const pl = val - h.cost;
    const plp = h.cost ? (pl / h.cost) * 100 : 0;
    return { ...h, last, ch, val, pl, plp, breakEvenPL: pl + h.realized };
  });
}

export function usePortfolio(): PortfolioData {
  const d = useData();
  const holdings = useMemo(
    () => applyLive(d.holdings, d.snapshots, d.quotes),
    [d.holdings, d.snapshots, d.quotes],
  );
  const portfolio = useMemo<Portfolio>(() => {
    const invested = holdings.reduce((s, h) => s + h.val, 0);
    return {
      ...d.portfolio,
      invested,
      value: invested + d.portfolio.cash,
      totalPL: holdings.reduce((s, h) => s + h.pl, 0),
      todayPL: holdings.reduce((s, h) => s + (h.val * h.ch) / 100, 0),
    };
  }, [holdings, d.portfolio]);
  return { holdings, portfolio, allocation: d.allocation, activity: d.activity };
}
