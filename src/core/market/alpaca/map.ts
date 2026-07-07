import type { StockSnapshot } from '../provider';
import type { Candle } from '../schemas';
import type { AlpacaBar, AlpacaSnapshot } from './schemas';

export function mapBar(b: AlpacaBar): Candle {
  return { o: b.o, h: b.h, l: b.l, c: b.c };
}

export function mapBars(bars: readonly AlpacaBar[]): Candle[] {
  return bars.map(mapBar);
}

export function mapSnapshot(symbol: string, s: AlpacaSnapshot): StockSnapshot {
  const price = s.latestTrade?.p ?? s.dailyBar?.c ?? 0;
  const prevClose = s.prevDailyBar?.c ?? null;
  const changePct = prevClose && prevClose !== 0 ? ((price - prevClose) / prevClose) * 100 : 0;
  return {
    symbol,
    price,
    changePct,
    open: s.dailyBar?.o ?? null,
    high: s.dailyBar?.h ?? null,
    low: s.dailyBar?.l ?? null,
    volume: s.dailyBar?.v ?? null,
    prevClose,
  };
}
