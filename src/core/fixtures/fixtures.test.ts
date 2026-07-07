import { describe, expect, it } from 'vitest';
import { INDICES, TRADES, UNIVERSE } from './market';
import { ALLOCATION, HOLDINGS, PORTFOLIO } from './portfolio';

// Fixtures are parsed through their zod schemas at import time, so simply
// importing them already asserts they satisfy the schemas. These add invariants.

describe('fixtures', () => {
  it('loads the seven holdings', () => {
    expect(HOLDINGS).toHaveLength(7);
    const aapl = HOLDINGS.find((h) => h.t === 'AAPL');
    expect(aapl?.shares).toBe(24);
  });

  it('reconciles portfolio totals from holdings + cash', () => {
    const invested = HOLDINGS.reduce((s, h) => s + h.val, 0);
    expect(PORTFOLIO.invested).toBeCloseTo(invested);
    expect(PORTFOLIO.value).toBeCloseTo(invested + PORTFOLIO.cash);
  });

  it('exposes a searchable universe, indices and trade ledgers', () => {
    expect(UNIVERSE.length).toBeGreaterThan(HOLDINGS.length);
    expect(INDICES.some((i) => i.sym === 'SPX')).toBe(true);
    expect(TRADES['AAPL']).toHaveLength(2);
  });

  it('allocation percentages sum to 100', () => {
    expect(ALLOCATION.reduce((s, a) => s + a.pct, 0)).toBe(100);
  });
});
