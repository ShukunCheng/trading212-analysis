import { z } from 'zod';

// Non-secret runtime config read from import.meta.env (VITE_*). Validated at the
// boundary with zod (see web entry). User SECRETS (Trading212 read-only key,
// Alpaca key id/secret) are NEVER env vars — they are BYOK, entered at runtime
// and stored in localStorage on the device.
export const EnvSchema = z.object({
  VITE_MARKET_PROVIDER: z.enum(['alpaca', 'finnhub']).default('alpaca'),
  VITE_ALPACA_DATA_URL: z.string().default('https://data.alpaca.markets/v2'),
  VITE_ALPACA_WS_URL: z.string().default('wss://stream.data.alpaca.markets/v2/iex'),
  VITE_TRADING212_ENV: z.enum(['demo', 'live']).default('demo'),
  VITE_TRADING212_PROXY_URL: z.string().default(''),
  VITE_MARKETDATA_PROXY_URL: z.string().default(''),
});

export type Env = z.infer<typeof EnvSchema>;
