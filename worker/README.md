# trading212-analysis · CORS proxy worker (optional)

A thin, **stateless** Cloudflare Worker that lets the browser reach **Trading212**, which doesn't
send CORS headers. It is **optional** and **isolated** — the app runs in demo mode without it, and
only needs it for live **Trading212 portfolio** data.

> **Alpaca does not need this.** Alpaca's data + trading REST and its WebSocket are CORS-open
> (they send `Access-Control-Allow-Origin: *` and allow the `APCA-*` headers), so the app calls
> Alpaca **directly** from the browser. Only Trading212 is routed through this proxy.

## What it does (and deliberately does not)

- **GET only.** It never proxies writes or trades.
- **Host allowlist:** `live.trading212.com`, `demo.trading212.com` (the Alpaca hosts are still
  allowlisted as an unused fallback, in case you ever want to route Alpaca through it too).
- Forwards only the credential headers (`Authorization`, and the `APCA-*` pair for the fallback).
- **Never stores or logs** your keys, request headers, or response bodies.
- Adds CORS for your app origin.

Your **READ-ONLY** Trading212 key passes through in headers to the upstream — nothing is persisted
here. Deploy it to *your own* Cloudflare account.

## Usage

The app calls `GET https://<worker>/?target=<url-encoded upstream URL>` with the credential headers.
The worker validates the host, forwards the GET, and returns the response with CORS headers.

## Develop / deploy

Locally you don't need to run this by hand — the repo's root `npm run dev:all` starts the Vite app
**and** this worker (on `http://localhost:8787`, which the Connect screen pre-fills in dev). To work
on the worker on its own:

```bash
cd worker
npm install
npm run typecheck        # tsc (no Cloudflare account needed)
npm run dev              # wrangler dev (local, no login required)
npm run deploy           # wrangler deploy (needs `wrangler login` once)
```

Deploy is only needed to host the PWA online (a public origin can't reach `localhost`). After
deploying, set the worker URL in the app's `.env.local` (or just paste it into the Connect screen):

```
VITE_TRADING212_PROXY_URL=https://<your-worker>.workers.dev
```

## Production hardening

Set `ALLOWED_ORIGINS` (comma-separated) in `wrangler.toml` `[vars]` or the dashboard so the worker
only adds CORS for your app origin. If unset, it reflects the request Origin (dev convenience only).
