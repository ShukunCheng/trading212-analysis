# cors-spike (throwaway)

Disposable check that the browser **cannot** call Trading212 directly (which is why `worker/` exists).
Delete this folder once you've confirmed the result.

```bash
npx serve cors-spike     # or: python -m http.server -d cors-spike 8000
# open the printed URL, paste a READ-ONLY demo key, click "Try direct fetch"
```

Expected: a CORS / network failure (the request is blocked by the browser).

Server-side reachability has already been confirmed (Trading212 + Alpaca return HTTP 401 to
unauthenticated server requests — reachable, auth required, no server-side CORS), so the
`worker/` proxy is the correct fix.
