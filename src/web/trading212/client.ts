import type { Trading212Env } from '../../core/credentials/types';
import type { Holding, Portfolio } from '../../core/portfolio/schemas';
import { mapHolding, mapPortfolio } from '../../core/trading212/map';
import { T212CashSchema, T212PortfolioSchema } from '../../core/trading212/schemas';
import { fetchJson, proxied } from '../http';

export function trading212Base(env: Trading212Env): string {
  return env === 'live'
    ? 'https://live.trading212.com/api/v0'
    : 'https://demo.trading212.com/api/v0';
}

export interface Trading212Snapshot {
  holdings: Holding[];
  portfolio: Portfolio;
}

// Read-only: only GETs account cash + open positions. The user's key must be a
// READ-ONLY key (never logged). Auth header carries the raw key — confirm the
// exact scheme against your account during the first live call.
export async function fetchTrading212(cfg: {
  env: Trading212Env;
  proxyUrl: string;
  apiKey: string;
}): Promise<Trading212Snapshot> {
  const base = trading212Base(cfg.env);
  const headers = { Authorization: cfg.apiKey };

  const cash = T212CashSchema.parse(
    await fetchJson(proxied(cfg.proxyUrl, `${base}/equity/account/cash`), headers),
  );
  const positions = T212PortfolioSchema.parse(
    await fetchJson(proxied(cfg.proxyUrl, `${base}/equity/portfolio`), headers),
  );

  const holdings = positions.map(mapHolding);
  return { holdings, portfolio: mapPortfolio(cash, holdings) };
}
