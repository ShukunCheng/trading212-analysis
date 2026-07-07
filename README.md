# Trading212 Analysis

A local-first, **bring-your-own-key (BYOK)** personal stock-investment analysis tool. There is no
backend to run: you supply your own read-only credentials, which stay on your device. The web app is
an installable **PWA** built with React + Vite, and its UI is implemented from the Claude Design
project _"Trading212 Analysis"_.

> **Status — Pass 1:** the mobile Phone App (Portfolio, Search, Settings, Stock Detail with an
> annotated price chart, and a bottom-sheet order ticket) rendered from typed, zod-validated sample
> data. Live Trading212 / Alpaca data, the desktop product, and the interaction-standards style
> guide are later passes (see `CLAUDE.md`).

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

Other commands:

```bash
npm run build      # typecheck + production build (+ PWA artifacts in dist/)
npm run preview    # serve the production build
npm run typecheck  # tsc --noEmit (strictest)
npm run check      # Biome lint + format check
npm test           # Vitest
```

### Live data (optional)

Demo mode needs nothing extra. For **live** Trading212 + Alpaca data you also run the CORS proxy in
`worker/`. One-time install of its deps:

```bash
cd worker && npm install && cd ..
```

Then run the web app and the proxy together with one command:

```bash
npm run dev:all     # web (http://localhost:5173) + worker proxy (http://localhost:8787)
# or, in separate terminals:  npm run dev   and   npm run dev:worker
```

On the **/connect** screen, set the proxy URL to `http://localhost:8787`, paste a READ-ONLY
Trading212 key and an Alpaca paper-account key, and Connect. To deploy the proxy for real use, see
`worker/README.md`.


## Stack

- **React + Vite**, configured as an installable **PWA** (`vite-plugin-pwa`).
- **TypeScript** with `@tsconfig/strictest`; **Biome** for lint + format (single config).
- **zod** at every external boundary; TS types derived via `z.infer`.
- Charts are self-contained **SVG** components ported from the design (no charting dependency).
- Routing via **react-router-dom**.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/core/**` | Platform-agnostic (DOM-free) domain: zod schemas + types, `computePosition`, chart math, formatters, fixtures. |
| `src/ui/**` | Presentational React: primitives, the annotated chart, theme provider. |
| `src/data/**` | Hooks that serve fixtures now and swap to live data later (the integration seam). |
| `src/screens/mobile/**` | The Phone App screens. |
| `src/styles/tokens.css` | Design tokens (light/dark), ported verbatim. |

## Security model (BYOK)

- Your API keys are entered at runtime and stored in `localStorage` — **never** committed, never put
  in `.env`, never logged.
- The Trading212 key must be **read-only**. For market data, an Alpaca **paper-account** key is
  recommended; the app only ever calls read-only data endpoints.
- The service worker never caches authenticated API responses.

See `CLAUDE.md` and `.claude/rules/` for the full conventions.
