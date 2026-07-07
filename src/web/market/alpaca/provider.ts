import type { CandleQuery, MarketDataProvider, QuoteUpdate } from '../../../core/market/provider';
import {
  type AlpacaRestConfig,
  fetchAsset,
  fetchCandles,
  fetchSnapshot,
  fetchSnapshots,
} from './rest';
import { openAlpacaSocket } from './socket';

export interface AlpacaConfig extends AlpacaRestConfig {
  wsUrl: string;
}

export function createAlpacaProvider(cfg: AlpacaConfig): MarketDataProvider {
  return {
    getCandles: (symbol: string, opts?: CandleQuery) => fetchCandles(cfg, symbol, opts),
    getSnapshot: (symbol: string) => fetchSnapshot(cfg, symbol).catch(() => null),
    getSnapshots: (symbols: string[]) => fetchSnapshots(cfg, symbols).catch(() => ({})),
    getAsset: (symbol: string) => fetchAsset(cfg, symbol),
    subscribe: (symbols: string[], onQuote: (q: QuoteUpdate) => void) =>
      openAlpacaSocket({
        wsUrl: cfg.wsUrl,
        keyId: cfg.keyId,
        secret: cfg.secret,
        symbols,
        onQuote,
      }),
  };
}
