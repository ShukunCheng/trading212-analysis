---
description: Lint, typecheck, test, and build the project; report pass/fail
---

Run the full verification gate. Run each step, capture output, and report a concise pass/fail
summary. Do NOT claim success unless every step is green; show the failing output otherwise.

1. `npm run check` — Biome lint + format
2. `npm run typecheck` — `tsc --noEmit` (app + node, strictest)
3. `npm test` — Vitest
4. `npm run build` — Vite production build (+ PWA artifacts)
