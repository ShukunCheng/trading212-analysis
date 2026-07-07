import { rand } from '../rand';
import type { Trade } from './schemas';

// Pure (DOM-free) chart-series math, ported from the design's stock-detail.jsx
// so the annotated chart renders identically. Unit-tested.

/** Deterministic price series scaled to the real price range, ending at `last`. */
export function priceSeries(seed: number, last: number, n = 96): number[] {
  const r = rand(seed);
  const out: number[] = [];
  let v = last * 0.52;
  for (let i = 0; i < n; i++) {
    v += (r() - 0.44) * last * 0.03;
    out.push(Math.max(last * 0.2, v));
  }
  const end = out[n - 1] ?? last;
  const shift = last - end;
  return out.map((x) => x + shift);
}

export interface ChartDomain {
  yMin: number;
  yMax: number;
}

/**
 * y-domain driven by the visible price + your trade prices only — NOT by the
 * average/break-even lines, so a far-off basis never squishes the chart (those
 * lines are simply hidden when they fall outside this range).
 */
export function chartDomain(values: number[], trades: readonly Trade[] | undefined): ChartDomain {
  const extra = (trades ?? []).map((t) => t.price);
  const lo = Math.min(...values, ...extra);
  const hi = Math.max(...values, ...extra);
  const padR = (hi - lo) * 0.12 || 1;
  return { yMin: lo - padR, yMax: hi + padR };
}
