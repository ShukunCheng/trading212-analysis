import { z } from 'zod';

// Alpaca market-data schemas (validated at the boundary).

export const AlpacaBarSchema = z.object({
  t: z.string(), // RFC-3339 timestamp
  o: z.number(),
  h: z.number(),
  l: z.number(),
  c: z.number(),
  v: z.number().optional(),
});
export type AlpacaBar = z.infer<typeof AlpacaBarSchema>;

export const AlpacaBarsResponseSchema = z.object({
  bars: z.array(AlpacaBarSchema).nullable().optional(),
  symbol: z.string().optional(),
  next_page_token: z.string().nullable().optional(),
});

// WebSocket trade message: { T: 't', S: symbol, p: price, t: timestamp }
export const AlpacaWsTradeSchema = z.object({
  T: z.literal('t'),
  S: z.string(),
  p: z.number(),
  t: z.string().optional(),
});

// WebSocket control message: { T: 'success' | 'error' | 'subscription', msg?, code? }
export const AlpacaWsControlSchema = z.object({
  T: z.enum(['success', 'error', 'subscription']),
  msg: z.string().optional(),
  code: z.number().optional(),
});

const AlpacaOhlcvSchema = z.object({
  o: z.number(),
  h: z.number(),
  l: z.number(),
  c: z.number(),
  v: z.number().optional(),
});

// Snapshot: latest trade + today's and previous daily bars.
export const AlpacaSnapshotSchema = z.object({
  latestTrade: z.object({ p: z.number() }).optional(),
  dailyBar: AlpacaOhlcvSchema.optional(),
  prevDailyBar: AlpacaOhlcvSchema.optional(),
});
export type AlpacaSnapshot = z.infer<typeof AlpacaSnapshotSchema>;

export const AlpacaSnapshotsResponseSchema = z.record(z.string(), AlpacaSnapshotSchema);

// Asset metadata (Trading API) — used for company name + exchange.
export const AlpacaAssetSchema = z.object({
  symbol: z.string(),
  name: z.string(),
  exchange: z.string(),
});
