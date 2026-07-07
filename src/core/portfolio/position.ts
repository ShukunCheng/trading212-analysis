import type { Trade } from '../market/schemas';

// Reduce a trade ledger to current position + cost basis + realized P/L.
// Ported from the design's app-data.jsx computePosition (logic unchanged):
//   avg     = remaining cost / remaining shares        (your real average price)
//   effAvg  = (cost − realized profit) / shares        (break-even incl. realized)

export interface Position {
  shares: number;
  cost: number;
  realized: number;
  avg: number;
  effAvg: number;
}

export function computePosition(trades: readonly Trade[] | undefined): Position {
  let shares = 0;
  let cost = 0;
  let realized = 0;
  for (const tr of trades ?? []) {
    if (tr.type === 'BUY') {
      cost += tr.price * tr.shares;
      shares += tr.shares;
    } else {
      const a = shares ? cost / shares : 0;
      realized += (tr.price - a) * tr.shares;
      cost -= a * tr.shares;
      shares -= tr.shares;
    }
  }
  const avg = shares ? cost / shares : 0;
  const effAvg = shares ? (cost - realized) / shares : 0;
  return { shares, cost, realized, avg, effAvg };
}
