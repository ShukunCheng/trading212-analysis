import type { Holding, Portfolio } from '../portfolio/schemas';
import type { T212Cash, T212Position } from './schemas';

// Map Trading212 responses into the app's domain types (anti-corruption layer).
// Trading212 doesn't expose name/sector/day-change in the portfolio endpoint, so
// those are filled conservatively; live day-change comes from Alpaca quotes.

/** Trading212 tickers look like "AAPL_US_EQ" — take the base symbol. */
export function t212Symbol(ticker: string): string {
  return ticker.split('_')[0] ?? ticker;
}

function seedFor(sym: string): number {
  return [...sym].reduce((a, c) => a + c.charCodeAt(0), 0) || 1;
}

export function mapHolding(p: T212Position): Holding {
  const t = t212Symbol(p.ticker);
  const shares = p.quantity;
  const avg = p.averagePrice;
  const last = p.currentPrice;
  const val = shares * last;
  const cost = shares * avg;
  const pl = p.ppl;
  const plp = cost ? (pl / cost) * 100 : 0;
  return {
    t,
    n: t,
    sector: 'Other',
    shares,
    avg,
    last,
    ch: 0,
    seed: seedFor(t),
    val,
    cost,
    pl,
    plp,
    realized: 0,
    effAvg: avg,
    breakEvenPL: pl,
    breakEvenP: plp,
  };
}

export function mapPortfolio(cash: T212Cash, holdings: readonly Holding[]): Portfolio {
  const invested = holdings.reduce((s, h) => s + h.val, 0);
  return {
    value: invested + cash.free,
    cash: cash.free,
    invested,
    totalPL: holdings.reduce((s, h) => s + h.pl, 0),
    totalCost: holdings.reduce((s, h) => s + h.cost, 0),
    todayPL: holdings.reduce((s, h) => s + (h.val * h.ch) / 100, 0),
  };
}
