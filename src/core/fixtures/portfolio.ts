import { z } from 'zod';
import { computePosition } from '../portfolio/position';
import {
  type Activity,
  ActivitySchema,
  type Allocation,
  AllocationSchema,
  type Holding,
  HoldingSchema,
  type Portfolio,
  PortfolioSchema,
} from '../portfolio/schemas';
import { TRADES } from './market';

// Holdings reconciled with their trade ledgers (mirrors app-data.jsx): total P/L
// is unrealized vs avg cost; break-even P/L adds realized gains from sold shares.

interface RawHolding {
  t: string;
  n: string;
  sector: string;
  shares: number;
  avg: number;
  last: number;
  ch: number;
  seed: number;
}

const RAW: readonly RawHolding[] = [
  {
    t: 'AAPL',
    n: 'Apple Inc.',
    sector: 'Technology',
    shares: 24,
    avg: 168.4,
    last: 192.46,
    ch: 1.32,
    seed: 1,
  },
  {
    t: 'NVDA',
    n: 'NVIDIA Corp.',
    sector: 'Technology',
    shares: 18,
    avg: 84.6,
    last: 124.78,
    ch: 3.42,
    seed: 7,
  },
  {
    t: 'VOO',
    n: 'Vanguard S&P 500',
    sector: 'ETF',
    shares: 14,
    avg: 482.1,
    last: 524.18,
    ch: 0.62,
    seed: 3,
  },
  {
    t: 'MSFT',
    n: 'Microsoft',
    sector: 'Technology',
    shares: 8,
    avg: 380.2,
    last: 418.92,
    ch: 0.84,
    seed: 5,
  },
  {
    t: 'TSLA',
    n: 'Tesla Inc.',
    sector: 'Consumer',
    shares: 12,
    avg: 218.4,
    last: 213.74,
    ch: -1.18,
    seed: 9,
  },
  {
    t: 'META',
    n: 'Meta Platforms',
    sector: 'Technology',
    shares: 6,
    avg: 461.2,
    last: 528.31,
    ch: -0.68,
    seed: 12,
  },
  {
    t: 'JPM',
    n: 'JPMorgan Chase',
    sector: 'Financials',
    shares: 9,
    avg: 198.2,
    last: 211.84,
    ch: -0.21,
    seed: 15,
  },
];

const CASH = 3124.18;

export const HOLDINGS: readonly Holding[] = z.array(HoldingSchema).parse(
  RAW.map((r) => {
    const trades = TRADES[r.t];
    const p = computePosition(trades);
    const hasTrades = (trades?.length ?? 0) > 0;
    const avg = hasTrades ? p.avg : r.avg;
    const effAvg = hasTrades ? p.effAvg : r.avg;
    const cost = r.shares * avg;
    const val = r.shares * r.last;
    const pl = val - cost;
    const plp = cost ? (pl / cost) * 100 : 0;
    const breakEvenPL = pl + p.realized;
    const effCost = effAvg * r.shares;
    const breakEvenP = effCost ? (breakEvenPL / effCost) * 100 : 0;
    return { ...r, avg, effAvg, realized: p.realized, cost, val, pl, plp, breakEvenPL, breakEvenP };
  }),
);

const investedTotal = HOLDINGS.reduce((s, h) => s + h.val, 0);

export const PORTFOLIO: Portfolio = PortfolioSchema.parse({
  value: investedTotal + CASH,
  cash: CASH,
  invested: investedTotal,
  totalPL: HOLDINGS.reduce((s, h) => s + h.pl, 0),
  totalCost: HOLDINGS.reduce((s, h) => s + h.cost, 0),
  todayPL: HOLDINGS.reduce((s, h) => s + (h.val * h.ch) / 100, 0),
});

export const ALLOCATION: readonly Allocation[] = z.array(AllocationSchema).parse([
  { name: 'Technology', pct: 58, color: '#0A84FF' },
  { name: 'ETFs', pct: 22, color: '#34C759' },
  { name: 'Consumer', pct: 8, color: '#FF9500' },
  { name: 'Financials', pct: 6, color: '#AF52DE' },
  { name: 'Cash', pct: 6, color: '#8A939F' },
]);

export const ACTIVITY: readonly Activity[] = z.array(ActivitySchema).parse([
  { type: 'BUY', sym: 'AAPL', sh: 2, px: 192.46, total: 384.92, when: 'Today · 14:32' },
  { type: 'DIV', sym: 'VOO', sh: 14, px: 1.84, total: 25.76, when: 'Today · 09:00' },
  { type: 'SELL', sym: 'TSLA', sh: 3, px: 215.04, total: 645.12, when: 'Yesterday' },
  { type: 'BUY', sym: 'NVDA', sh: 4, px: 121.32, total: 485.28, when: '2 days ago' },
  { type: 'DEP', sym: null, sh: null, px: null, total: 1500.0, when: '3 days ago' },
]);
