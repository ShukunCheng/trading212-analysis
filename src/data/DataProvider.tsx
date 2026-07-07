import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { env } from '../config/env';
import { INDICES, TRADES, UNIVERSE } from '../core/fixtures/market';
import { ACTIVITY, ALLOCATION, HOLDINGS, PORTFOLIO } from '../core/fixtures/portfolio';
import type { MarketDataProvider, StockSnapshot } from '../core/market/provider';
import type { MarketIndex, Trade, UniverseItem } from '../core/market/schemas';
import type { Activity, Allocation, Holding, Portfolio } from '../core/portfolio/schemas';
import { credentialStore } from '../web/credentials/local-store';
import { createAlpacaProvider } from '../web/market/alpaca/provider';
import { fetchTrading212, type Trading212Snapshot } from '../web/trading212/client';
import { getProxyUrl } from './connection';

export type DataStatus = 'demo' | 'connecting' | 'live' | 'error';

export interface DataContextValue {
  status: DataStatus;
  error: string | null;
  holdings: readonly Holding[];
  portfolio: Portfolio;
  allocation: readonly Allocation[];
  activity: readonly Activity[];
  universe: readonly UniverseItem[];
  indices: readonly MarketIndex[];
  trades: Record<string, Trade[]>;
  quotes: Record<string, number>;
  snapshots: Record<string, StockSnapshot>;
  provider: MarketDataProvider | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

const unique = (arr: string[]): string[] => [...new Set(arr)];

function alpacaTradingUrl(envName: 'paper' | 'live'): string {
  return envName === 'live'
    ? 'https://api.alpaca.markets/v2'
    : 'https://paper-api.alpaca.markets/v2';
}

// Demo (fixtures) by default; connecting BYOK credentials swaps the portfolio to
// live Trading212 data and overlays real Alpaca snapshots/quotes everywhere.
export function DataProvider({ children }: { children: ReactNode }) {
  const [base, setBase] = useState<Trading212Snapshot | null>(null);
  const [quotes, setQuotes] = useState<Record<string, number>>({});
  const [snapshots, setSnapshots] = useState<Record<string, StockSnapshot>>({});
  const [status, setStatus] = useState<DataStatus>('demo');
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<MarketDataProvider | null>(null);
  const unsub = useRef<(() => void) | null>(null);

  const disconnect = useCallback(() => {
    unsub.current?.();
    unsub.current = null;
    setProvider(null);
    setBase(null);
    setQuotes({});
    setSnapshots({});
    setError(null);
    setStatus('demo');
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    setStatus('connecting');
    const cred = credentialStore.load();
    const proxyUrl =
      getProxyUrl() || env.VITE_TRADING212_PROXY_URL || env.VITE_MARKETDATA_PROXY_URL;
    try {
      let t212: Trading212Snapshot | null = null;
      if (credentialStore.hasTrading212() && cred.trading212Key) {
        if (!proxyUrl) {
          throw new Error('Trading212 needs the worker proxy URL (Alpaca connects directly).');
        }
        t212 = await fetchTrading212({
          env: cred.trading212Env ?? 'demo',
          proxyUrl,
          apiKey: cred.trading212Key,
        });
      }
      if (credentialStore.hasAlpaca() && cred.alpacaKeyId && cred.alpacaSecret) {
        const alpaca = createAlpacaProvider({
          dataUrl: env.VITE_ALPACA_DATA_URL,
          tradingUrl: alpacaTradingUrl(cred.alpacaEnv ?? 'paper'),
          wsUrl: env.VITE_ALPACA_WS_URL,
          keyId: cred.alpacaKeyId,
          secret: cred.alpacaSecret,
        });
        setProvider(alpaca);
        const symbols = unique([
          ...(t212?.holdings ?? HOLDINGS).map((h) => h.t),
          ...UNIVERSE.map((u) => u.t),
        ]);
        setSnapshots(await alpaca.getSnapshots(symbols));
        unsub.current?.();
        unsub.current = alpaca.subscribe(symbols, (q) =>
          setQuotes((prev) => ({ ...prev, [q.symbol]: q.price })),
        );
      }
      if (t212) {
        setBase(t212);
      }
      if (!t212 && !(credentialStore.hasAlpaca() && cred.alpacaKeyId)) {
        throw new Error('Add a Trading212 or Alpaca key first.');
      }
      setStatus('live');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connection failed');
      setStatus('error');
    }
  }, []);

  useEffect(() => () => unsub.current?.(), []);

  const value = useMemo<DataContextValue>(
    () => ({
      status,
      error,
      holdings: base?.holdings ?? HOLDINGS,
      portfolio: base?.portfolio ?? PORTFOLIO,
      allocation: ALLOCATION,
      activity: ACTIVITY,
      universe: UNIVERSE,
      indices: INDICES,
      trades: TRADES,
      quotes,
      snapshots,
      provider,
      connect,
      disconnect,
    }),
    [status, error, base, quotes, snapshots, provider, connect, disconnect],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (ctx === null) {
    throw new Error('useData must be used within <DataProvider>');
  }
  return ctx;
}
