import { describe, expect, it } from 'vitest';
import { mapHolding, mapPortfolio, t212Symbol } from './map';
import { T212CashSchema, T212PortfolioSchema } from './schemas';

describe('trading212 mapping', () => {
  it('parses a portfolio response and strips unknown fields', () => {
    const positions = T212PortfolioSchema.parse([
      {
        ticker: 'AAPL_US_EQ',
        quantity: 10,
        averagePrice: 150,
        currentPrice: 192,
        ppl: 420,
        maxBuy: 99,
      },
    ]);
    expect(positions).toHaveLength(1);
    expect(positions[0]).not.toHaveProperty('maxBuy');
  });

  it('maps a position into a domain holding', () => {
    const h = mapHolding({
      ticker: 'AAPL_US_EQ',
      quantity: 10,
      averagePrice: 150,
      currentPrice: 192,
      ppl: 420,
    });
    expect(h.t).toBe('AAPL');
    expect(h.shares).toBe(10);
    expect(h.val).toBeCloseTo(1920);
    expect(h.cost).toBeCloseTo(1500);
    expect(h.pl).toBeCloseTo(420);
  });

  it('builds a portfolio from cash + holdings', () => {
    const cash = T212CashSchema.parse({ free: 1000, total: 2920 });
    const h = mapHolding({
      ticker: 'AAPL_US_EQ',
      quantity: 10,
      averagePrice: 150,
      currentPrice: 192,
      ppl: 420,
    });
    const p = mapPortfolio(cash, [h]);
    expect(p.cash).toBe(1000);
    expect(p.invested).toBeCloseTo(1920);
    expect(p.value).toBeCloseTo(2920);
  });

  it('strips the Trading212 ticker suffix', () => {
    expect(t212Symbol('NVDA_US_EQ')).toBe('NVDA');
    expect(t212Symbol('PLAIN')).toBe('PLAIN');
  });
});
