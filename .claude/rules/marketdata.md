# Rule: market data (Alpaca, behind an interface)

- Market data is accessed behind a provider-agnostic `MarketDataProvider` interface so the source
  stays swappable. Current choice: **Alpaca** (free tier: historical IEX bars + live WebSocket).
- Auth: Alpaca uses `APCA-API-KEY-ID` + `APCA-API-SECRET-KEY`. Alpaca keys can place trades, so
  prefer a **paper-account** key; the app must only ever call read-only **data** endpoints, never
  trading endpoints.
- Verified during the CORS spike: Alpaca's data (`data.alpaca.markets`) and trading
  (`paper-api`/`api.alpaca.markets`) REST endpoints return `Access-Control-Allow-Origin: *` and
  allow the `APCA-*` headers, so the browser calls Alpaca **directly** — REST *and* WebSocket, with
  no proxy. Only Trading212 (no CORS) is routed through the `worker/` proxy.
- Validate every Alpaca response with zod and map it into the `src/core/market` domain types.
