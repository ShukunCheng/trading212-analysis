import { AlpacaWsControlSchema, AlpacaWsTradeSchema } from '../../../core/market/alpaca/schemas';
import type { QuoteUpdate } from '../../../core/market/provider';

export interface AlpacaSocketConfig {
  wsUrl: string;
  keyId: string;
  secret: string;
  symbols: string[];
  onQuote: (q: QuoteUpdate) => void;
}

// Connects directly from the browser (WebSockets aren't subject to the CORS
// preflight). Auth + subscribe happen over the socket; the secret is sent only in
// the auth frame to Alpaca and is never logged.
export function openAlpacaSocket(cfg: AlpacaSocketConfig): () => void {
  const ws = new WebSocket(cfg.wsUrl);

  ws.addEventListener('open', () => {
    ws.send(JSON.stringify({ action: 'auth', key: cfg.keyId, secret: cfg.secret }));
  });

  ws.addEventListener('message', (ev) => {
    if (typeof ev.data !== 'string') {
      return;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(ev.data);
    } catch {
      return;
    }
    if (!Array.isArray(parsed)) {
      return;
    }
    for (const msg of parsed) {
      const trade = AlpacaWsTradeSchema.safeParse(msg);
      if (trade.success) {
        cfg.onQuote({ symbol: trade.data.S, price: trade.data.p });
        continue;
      }
      const control = AlpacaWsControlSchema.safeParse(msg);
      if (
        control.success &&
        control.data.T === 'success' &&
        control.data.msg === 'authenticated' &&
        cfg.symbols.length > 0
      ) {
        ws.send(JSON.stringify({ action: 'subscribe', trades: cfg.symbols }));
      }
    }
  });

  return () => {
    try {
      ws.close();
    } catch {
      // already closing/closed
    }
  };
}
