import { mapBars, mapSnapshot } from '../../../core/market/alpaca/map';
import {
  AlpacaAssetSchema,
  AlpacaBarsResponseSchema,
  AlpacaSnapshotSchema,
  AlpacaSnapshotsResponseSchema,
} from '../../../core/market/alpaca/schemas';
import type { AssetInfo, CandleQuery, StockSnapshot } from '../../../core/market/provider';
import type { Candle } from '../../../core/market/schemas';
import { fetchJson } from '../../http';

// Alpaca is CORS-open (verified: data + trading REST send `Access-Control-Allow-Origin: *`
// and allow the APCA-* headers), so the browser calls it directly — no proxy.
export interface AlpacaRestConfig {
  dataUrl: string;
  tradingUrl: string;
  keyId: string;
  secret: string;
}

function authHeaders(cfg: AlpacaRestConfig): Record<string, string> {
  return { 'APCA-API-KEY-ID': cfg.keyId, 'APCA-API-SECRET-KEY': cfg.secret };
}

const stripSlash = (url: string) => url.replace(/\/+$/, '');

export async function fetchCandles(
  cfg: AlpacaRestConfig,
  symbol: string,
  opts?: CandleQuery,
): Promise<Candle[]> {
  const tf = opts?.timeframe ?? '1Day';
  const limit = opts?.limit ?? 90;
  const upstream = `${stripSlash(cfg.dataUrl)}/stocks/${encodeURIComponent(symbol)}/bars?timeframe=${encodeURIComponent(tf)}&limit=${limit}&adjustment=raw&feed=iex`;
  const parsed = AlpacaBarsResponseSchema.parse(await fetchJson(upstream, authHeaders(cfg)));
  return mapBars(parsed.bars ?? []);
}

export async function fetchSnapshot(cfg: AlpacaRestConfig, symbol: string): Promise<StockSnapshot> {
  const upstream = `${stripSlash(cfg.dataUrl)}/stocks/${encodeURIComponent(symbol)}/snapshot?feed=iex`;
  const snap = AlpacaSnapshotSchema.parse(await fetchJson(upstream, authHeaders(cfg)));
  return mapSnapshot(symbol, snap);
}

export async function fetchSnapshots(
  cfg: AlpacaRestConfig,
  symbols: string[],
): Promise<Record<string, StockSnapshot>> {
  if (symbols.length === 0) {
    return {};
  }
  const upstream = `${stripSlash(cfg.dataUrl)}/stocks/snapshots?symbols=${encodeURIComponent(symbols.join(','))}&feed=iex`;
  const data = AlpacaSnapshotsResponseSchema.parse(await fetchJson(upstream, authHeaders(cfg)));
  const out: Record<string, StockSnapshot> = {};
  for (const [sym, snap] of Object.entries(data)) {
    out[sym] = mapSnapshot(sym, snap);
  }
  return out;
}

export async function fetchAsset(cfg: AlpacaRestConfig, symbol: string): Promise<AssetInfo | null> {
  const upstream = `${stripSlash(cfg.tradingUrl)}/assets/${encodeURIComponent(symbol)}`;
  try {
    const a = AlpacaAssetSchema.parse(await fetchJson(upstream, authHeaders(cfg)));
    return { symbol: a.symbol, name: a.name, exchange: a.exchange };
  } catch {
    // Unknown symbol, or paper/live host mismatch — degrade gracefully (no name).
    return null;
  }
}
