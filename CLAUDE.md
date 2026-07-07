# Trading212 Analysis — project memory

Local-first, **bring-your-own-key (BYOK)** personal investing analysis tool. There is no backend I
maintain: each user supplies their own credentials, stored on-device. Web is a React + Vite **PWA**;
the UI is implemented from the Claude Design project "Trading212 Analysis" (imported via DesignSync).

## Commands (npm)
- `npm run dev` — Vite dev server
- `npm run build` — typecheck + Vite build (+ PWA artifacts)
- `npm run typecheck` — `tsc --noEmit` for app + node configs (strictest)
- `npm run check` — Biome lint + format check · `npm run format` — write formatting
- `npm test` — Vitest (run once) · `npm run test:watch`

## Architecture
- `src/core/**` — **platform-agnostic, DOM-free** (clean path to share with Expo later): zod
  schemas + inferred types (`*/schemas.ts`), `computePosition`, chart series math, `format.ts`,
  `rand.ts`, and `fixtures/**` (sample data validated by the schemas).
- `src/ui/**` — presentational React: `primitives/` (Icon, Sparkline, Delta, StockLogo),
  `charts/AnnotatedChart`, `theme/` (light/dark + accent via `[data-theme]`).
- `src/data/**` — `DataProvider` context + hooks (`usePortfolio`/`useMarket`/`useCandles`/
  `useConnection`). Demo (fixtures) by default; connecting BYOK credentials swaps to live Trading212
  portfolio and merges Alpaca real-time quotes + live candles. **Screens never import fixtures directly.**
- `src/web/**` — live clients (Trading212 read-only, Alpaca REST/WS), the localStorage credential
  store, and the proxied `fetch` helper. `worker/` is the deployable CORS proxy.
- `src/screens/mobile/**` — the Phone App (Portfolio, Search, Settings, Stock Detail, order sheet).
- `src/styles/tokens.css` — design tokens (ported verbatim). `src/config/env.ts` — zod-validated
  non-secret config.

## Hard rules (detail in .claude/rules/)
- **Repo-only Claude config** — never write `~/.claude/**` or any global scope. @.claude/rules/config-scope.md
- **Never log/print/commit any API key or secret** — keys are BYOK in localStorage, never env. @.claude/rules/security-secrets.md
- **Validate ALL external data with zod at the boundary**; derive types via `z.infer`. @.claude/rules/external-data-zod.md
- **Design fidelity** — build from ported tokens/primitives; no unapproved restyling. @.claude/rules/design-fidelity.md
- Trading212 key must be **read-only**; calls go via the CORS worker proxy (Pass 4). @.claude/rules/trading212.md
- Market data via **Alpaca** behind `MarketDataProvider`; prefer a paper-account key. @.claude/rules/marketdata.md
- The service worker must **never cache** authenticated API responses.

## Status
- **Pass 1 (done):** scaffold + design foundations + mobile PWA (fixtures, no live data).
- **Pass 2 (done):** responsive desktop "Product" — top-nav + sidebar shell, dashboard (Overview),
  Markets (Search), Settings, full Stock Detail + order ticket. App switches between the Phone App
  (`<900px`) and the desktop Product (`≥900px`) via `useMediaQuery`, sharing routes + data.
- **Pass 3 (built, then removed from the app per request):** the Interaction Standards style-guide
  (`art-spec.jsx` + States/Notifications/Onboarding showcase) was implemented at `/style-guide`, then
  removed — it was a design-standards reference, not a product screen. The spec-sheet classes it
  introduced stay in `tokens.css` (the desktop Search rows use `.spec-row`). Desktop top-nav links
  were also removed; navigation lives in the left sidebar.
- **Pass 4 (done):** live data — isolated `worker/` CORS proxy (deployable, GET-only, never logs);
  BYOK credential store + `/connect` UI; Trading212 (read-only) portfolio + Alpaca bars/WS clients
  (zod-validated → domain types); `DataProvider` swaps demo↔live, merging real-time quotes + live
  candles. SW never caches API responses. IndexedDB not needed yet.

## Conventions
- npm · Biome (single config) · `@tsconfig/strictest` · zod v4 · react-router-dom.
- A11y follow-up: custom div-controls (tabs/chips/rows) still need keyboard handlers; the Biome
  a11y rules `useKeyWithClickEvents` / `noStaticElementInteractions` are relaxed for now.
- Don't commit or push unless asked. Branch off `main` before committing.
