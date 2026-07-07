# core/ — platform-agnostic domain (DOM-free)

Nothing in `src/core/**` may import React, the DOM, or `src/ui` / `src/screens` / `src/data`. This
layer is the clean path to a future shared package (e.g. an Expo app).

- Define each zod schema and its `z.infer` type together in `*/schemas.ts`. See
  `.claude/rules/external-data-zod.md`.
- `fixtures/**` is sample data validated by the schemas; it is replaced by live, zod-validated
  Alpaca/Trading212 data in Pass 4 — behind the `src/data` hooks, never imported by screens directly.
- Keep functions here pure and unit-testable (`*.test.ts` colocated).
