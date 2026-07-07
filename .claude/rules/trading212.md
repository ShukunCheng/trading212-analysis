# Rule: Trading212 integration (Pass 4)

- Base URLs: `https://live.trading212.com/api/v0` (live) and `https://demo.trading212.com/api/v0`
  (demo). `api.trading212.com` does NOT exist — do not use it. Confirm the exact auth header during
  the CORS spike before writing the client.
- The user pastes a **READ-ONLY** API key. Never accept, request, or use a key with trading
  permissions.
- Browser → Trading212 is **CORS-blocked** (the Authorization header forces a preflight the API
  does not allow for third-party origins). All calls go through the isolated `./worker/` CORS proxy.
- The worker is a thin pass-through: upstream-host allowlist, **GET only**, read-only paths, forwards
  the auth header without storing or logging it, and adds CORS for the app origin. Stateless; no
  secrets baked in.
