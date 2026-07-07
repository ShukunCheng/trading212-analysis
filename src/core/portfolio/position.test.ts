import { describe, expect, it } from 'vitest';
import type { Trade } from '../market/schemas';
import { computePosition } from './position';

describe('computePosition', () => {
  it('returns a zero position for no trades', () => {
    expect(computePosition(undefined)).toEqual({
      shares: 0,
      cost: 0,
      realized: 0,
      avg: 0,
      effAvg: 0,
    });
  });

  it('averages multiple buys', () => {
    const trades: Trade[] = [
      { type: 'BUY', pos: 0.1, price: 100, shares: 10 },
      { type: 'BUY', pos: 0.5, price: 200, shares: 10 },
    ];
    const p = computePosition(trades);
    expect(p.shares).toBe(20);
    expect(p.avg).toBeCloseTo(150);
    expect(p.realized).toBe(0);
  });

  it('realizes profit on a sell and keeps the average of the remaining shares', () => {
    const trades: Trade[] = [
      { type: 'BUY', pos: 0.1, price: 100, shares: 10 },
      { type: 'SELL', pos: 0.5, price: 150, shares: 5 },
    ];
    const p = computePosition(trades);
    expect(p.shares).toBe(5);
    expect(p.avg).toBeCloseTo(100);
    expect(p.realized).toBeCloseTo(250);
    expect(p.effAvg).toBeCloseTo((p.cost - p.realized) / p.shares);
  });
});
