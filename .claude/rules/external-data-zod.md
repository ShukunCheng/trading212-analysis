# Rule: validate external data with zod

Every value crossing an external boundary — Trading212, Alpaca REST + WebSocket, persisted/imported
data, and `import.meta.env` — MUST be validated with a zod schema at the boundary.

- Define the schema once and derive the TS type with `z.infer`. Never hand-write a parallel type.
- Schemas live in `src/core/**/schemas.ts` (DOM-free). Live API responses are validated and then
  **mapped** into the domain types (anti-corruption layer) — never consumed raw.
- Fixtures in `src/core/fixtures/**` are parsed through their schemas at load, so they exercise the
  same boundary the live data will, and a fixture that drifts from the schema fails fast.
