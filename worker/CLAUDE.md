# worker/ — CORS proxy (path-scoped rules)

This is an isolated, **stateless** Cloudflare Worker. It is NOT a backend — keep it a thin
pass-through. See `.claude/rules/trading212.md` and `.claude/rules/security-secrets.md`.

- **GET only.** Never proxy writes, trades, or non-GET methods.
- Keep the **host allowlist** (`live`/`demo`.trading212.com, `data.alpaca.markets`); reject others.
- Forward only the allowlisted credential headers. **Never `console.log` / store** the auth headers,
  the `target`, or response bodies — they carry the user's keys and account data.
- Add CORS for the configured app origin(s) only (`ALLOWED_ORIGINS`); reflecting any origin is for
  local dev only.
- Typed against the `WebWorker` lib (no Cloudflare deps needed for `tsc --noEmit`). Don't add state,
  KV, secrets, or persistence — it must stay stateless.
