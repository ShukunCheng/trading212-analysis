import type { Candle } from './schemas';

export interface QuoteUpdate {
  symbol: string;
  price: number;
}

export interface CandleQuery {
  timeframe?: string | undefined;
  limit?: number | undefined;
}

/** Real-time-ish snapshot of a symbol (price, day change, today's OHLCV). */
export interface StockSnapshot {
  symbol: string;
  price: number;
  changePct: number;
  open: number | null;
  high: number | null;
  low: number | null;
  volume: number | null;
  prevClose: number | null;
}

export interface AssetInfo {
  symbol: string;
  name: string;
  exchange: string;
}

// Provider-agnostic market-data contract so the source (Alpaca today) stays
// swappable. REST history/snapshots go through the proxy; the WebSocket connects
// directly. Fields the provider can't supply are left to the caller to show as "—".
export interface MarketDataProvider {
  getCandles(symbol: string, opts?: CandleQuery): Promise<Candle[]>;
  getSnapshot(symbol: string): Promise<StockSnapshot | null>;
  getSnapshots(symbols: string[]): Promise<Record<string, StockSnapshot>>;
  getAsset(symbol: string): Promise<AssetInfo | null>;
  /** Subscribe to live trade prices. Returns an unsubscribe function. */
  subscribe(symbols: string[], onQuote: (q: QuoteUpdate) => void): () => void;
}
