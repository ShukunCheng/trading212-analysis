// Tiny fetch helper. Browser → Trading212 is CORS-blocked, so its requests go
// through the user's worker proxy: GET <proxy>/?target=<url>. Alpaca is CORS-open
// and called directly, so `proxied()` is now only used by the Trading212 client.

export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(`HTTP ${status}: ${message}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

/** Wrap an upstream URL for the worker proxy (or return it unchanged if none). */
export function proxied(proxyUrl: string, upstreamUrl: string): string {
  if (!proxyUrl) {
    return upstreamUrl;
  }
  return `${proxyUrl.replace(/\/+$/, '')}/?target=${encodeURIComponent(upstreamUrl)}`;
}

export async function fetchJson(url: string, headers: Record<string, string>): Promise<unknown> {
  const res = await fetch(url, { method: 'GET', headers });
  const text = await res.text();
  if (!res.ok) {
    // Upstream error bodies don't echo the key; keep the message short and never log it.
    throw new HttpError(res.status, text.slice(0, 200) || res.statusText);
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(res.status, 'Invalid JSON from upstream');
  }
}
