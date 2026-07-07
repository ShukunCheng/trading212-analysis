import { describe, expect, it } from 'vitest';
import { mapBars, mapSnapshot } from './map';
import { AlpacaBarsResponseSchema, AlpacaSnapshotSchema, AlpacaWsTradeSchema } from './schemas';

describe('alpaca bars', () => {
  it('parses and maps a bars response', () => {
    const r = AlpacaBarsResponseSchema.parse({
      symbol: 'AAPL',
      bars: [{ t: '2024-01-02T05:00:00Z', o: 1, h: 3, l: 0.5, c: 2, v: 100 }],
    });
    expect(mapBars(r.bars ?? [])).toEqual([{ o: 1, h: 3, l: 0.5, c: 2 }]);
  });

  it('tolerates a null bars array', () => {
    const r = AlpacaBarsResponseSchema.parse({ symbol: 'AAPL', bars: null });
    expect(mapBars(r.bars ?? [])).toEqual([]);
  });
});

describe('alpaca websocket', () => {
  it('parses a trade message', () => {
    const t = AlpacaWsTradeSchema.parse({ T: 't', S: 'AAPL', p: 192.5, t: '2024-01-02T05:00:00Z' });
    expect(t.S).toBe('AAPL');
    expect(t.p).toBe(192.5);
  });

  it('rejects a non-trade message shape', () => {
    expect(AlpacaWsTradeSchema.safeParse({ T: 'success', msg: 'authenticated' }).success).toBe(
      false,
    );
  });
});

describe('alpaca snapshot', () => {
  it('derives price, day change and OHLCV', () => {
    const snap = AlpacaSnapshotSchema.parse({
      latestTrade: { p: 110 },
      dailyBar: { o: 100, h: 112, l: 99, c: 108, v: 5000 },
      prevDailyBar: { o: 95, h: 101, l: 94, c: 100, v: 4000 },
    });
    const s = mapSnapshot('AAPL', snap);
    expect(s.price).toBe(110);
    expect(s.prevClose).toBe(100);
    expect(s.changePct).toBeCloseTo(10);
    expect(s.open).toBe(100);
    expect(s.high).toBe(112);
    expect(s.volume).toBe(5000);
  });

  it('falls back to the daily close and zero change with no prev/latest', () => {
    const s = mapSnapshot(
      'X',
      AlpacaSnapshotSchema.parse({ dailyBar: { o: 1, h: 2, l: 0.5, c: 1.5 } }),
    );
    expect(s.price).toBe(1.5);
    expect(s.changePct).toBe(0);
    expect(s.prevClose).toBeNull();
  });
});
