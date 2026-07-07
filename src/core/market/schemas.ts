import { z } from 'zod';

// Market-domain schemas. TS types are derived from the schemas (z.infer) so the
// validation boundary and the static types can never drift. These mirror the
// design's app-data.jsx shapes; live Trading212/Alpaca responses will be
// validated and mapped into these same shapes in Pass 4.

export const UniverseItemSchema = z.object({
  t: z.string(),
  n: z.string(),
  ex: z.string(),
  sector: z.string(),
  last: z.number(),
  ch: z.number(),
  cap: z.string(),
  seed: z.number(),
});
export type UniverseItem = z.infer<typeof UniverseItemSchema>;

export const MarketIndexSchema = z.object({
  n: z.string(),
  sym: z.string(),
  p: z.number(),
  d: z.number(),
});
export type MarketIndex = z.infer<typeof MarketIndexSchema>;

export const TradeSchema = z.object({
  type: z.enum(['BUY', 'SELL']),
  /** Position along the visible chart, 0..1 (left → now). */
  pos: z.number(),
  price: z.number(),
  shares: z.number(),
});
export type Trade = z.infer<typeof TradeSchema>;
export type TradeType = Trade['type'];

export const CandleSchema = z.object({
  o: z.number(),
  h: z.number(),
  l: z.number(),
  c: z.number(),
});
export type Candle = z.infer<typeof CandleSchema>;
