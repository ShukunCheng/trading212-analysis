// Optional CORS proxy for the trading212-analysis PWA.
//
// Browsers can't call api.trading212.com / data.alpaca.markets directly (no CORS
// headers, and the Authorization header forces a preflight the upstreams don't
// answer for third-party origins). This worker is a thin, STATELESS pass-through:
//
//   • GET only (read-only). Never proxies writes/trades.
//   • Upstream host allowlist (Trading212 live/demo + Alpaca data).
//   • Forwards ONLY the allowlisted auth headers, and NEVER logs them or bodies.
//   • Adds CORS for the configured app origin(s).
//
// The user's READ-ONLY Trading212 key / Alpaca (paper) key pass through in
// headers; nothing is stored or logged here. Deploy it to your own Cloudflare
// account. Set ALLOWED_ORIGINS (comma-separated) in production.

interface Env {
  ALLOWED_ORIGINS?: string;
}

const ALLOWED_HOSTS = new Set([
  'live.trading212.com',
  'demo.trading212.com',
  'data.alpaca.markets',
  'paper-api.alpaca.markets',
  'api.alpaca.markets',
]);

// Only these request headers are forwarded upstream (the user's credentials).
const FORWARD_HEADERS = ['authorization', 'apca-api-key-id', 'apca-api-secret-key'];

// Useful non-sensitive response headers to surface to the client.
const PASS_RESPONSE_HEADERS = [
  'content-type',
  'x-ratelimit-limit',
  'x-ratelimit-remaining',
  'x-ratelimit-reset',
  'x-ratelimit-used',
];

function corsHeaders(origin: string, env: Env): Record<string, string> {
  const configured = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  // No allowlist configured → reflect the Origin (dev convenience only).
  // Configured → reflect the Origin if allowed, else deny by echoing the first.
  const allow =
    configured.length === 0
      ? origin || '*'
      : configured.includes(origin)
        ? origin
        : (configured[0] ?? 'null');
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers':
      'Authorization, APCA-API-KEY-ID, APCA-API-SECRET-KEY, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(status: number, body: unknown, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const cors = corsHeaders(origin, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }
    if (request.method !== 'GET') {
      return json(405, { error: 'Only GET requests are proxied' }, cors);
    }

    const target = new URL(request.url).searchParams.get('target');
    if (!target) {
      return json(400, { error: 'Missing ?target=<encoded upstream url>' }, cors);
    }

    let upstream: URL;
    try {
      upstream = new URL(target);
    } catch {
      return json(400, { error: 'Invalid target url' }, cors);
    }
    if (upstream.protocol !== 'https:') {
      return json(400, { error: 'Only https targets are allowed' }, cors);
    }
    if (!ALLOWED_HOSTS.has(upstream.host)) {
      return json(403, { error: `Host not allowed: ${upstream.host}` }, cors);
    }

    // Forward only the allowlisted credential headers. Do not log them.
    const headers = new Headers({ Accept: 'application/json' });
    for (const name of FORWARD_HEADERS) {
      const value = request.headers.get(name);
      if (value) {
        headers.set(name, value);
      }
    }

    const upstreamResp = await fetch(upstream.toString(), { method: 'GET', headers });

    const out = new Headers(cors);
    for (const name of PASS_RESPONSE_HEADERS) {
      const value = upstreamResp.headers.get(name);
      if (value) {
        out.set(name, value);
      }
    }
    // Stream the body straight through — never read/log it here.
    return new Response(upstreamResp.body, { status: upstreamResp.status, headers: out });
  },
};
