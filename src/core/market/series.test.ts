import { describe, expect, it } from 'vitest';
import { chartDomain, priceSeries } from './series';

describe('priceSeries', () => {
  it('is deterministic and ends at the last price', () => {
    const a = priceSeries(7, 124.78);
    const b = priceSeries(7, 124.78);
    expect(a).toEqual(b);
    expect(a).toHaveLength(96);
    expect(a[a.length - 1]).toBeCloseTo(124.78);
  });
});

describe('chartDomain', () => {
  it('spans both the visible price range and trade prices', () => {
    const dom = chartDomain([100, 110, 120], [{ type: 'BUY', pos: 0.1, price: 60, shares: 1 }]);
    expect(dom.yMin).toBeLessThan(60);
    expect(dom.yMax).toBeGreaterThan(120);
  });
});
