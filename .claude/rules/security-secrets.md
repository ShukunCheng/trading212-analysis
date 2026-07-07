# Rule: never expose secrets (BYOK)

This is a bring-your-own-key tool. User credentials are entered at runtime and stored in
`localStorage` on the device — they are **never** environment variables, never committed, and never
sent anywhere except the upstream API (or the user's own proxy).

- **Never log, `console.*`, print, screenshot, or otherwise surface** an API key, secret, any
  request `Authorization` / `APCA-*` header, or response bodies that might contain them.
- `.env` / `.env.example` hold only **non-secret** config (base URLs, proxy URL, provider name).
  `.env.local` and `.env.*.local` are gitignored.
- The Trading212 API key MUST be **read-only** (see `trading212.md`). For Alpaca prefer a
  **paper-account** key; the app only ever calls read-only data endpoints (see `marketdata.md`).
- The service worker must **never cache** authenticated API responses.
- Before committing, scan the diff for anything resembling a key — use `/secret-scan`.
