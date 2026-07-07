// BYOK credential contract (DOM-free). Keys are entered at runtime and stored on
// the device only — never env vars, never committed, never logged.

export type Trading212Env = 'demo' | 'live';
export type AlpacaEnv = 'paper' | 'live';

export interface Credentials {
  /** Trading212 READ-ONLY API key. */
  trading212Key: string;
  trading212Env: Trading212Env;
  /** Alpaca key id + secret — prefer a PAPER-account key. */
  alpacaKeyId: string;
  alpacaSecret: string;
  /** Which Alpaca trading host backs the assets/metadata endpoint. */
  alpacaEnv: AlpacaEnv;
}

export interface CredentialStore {
  load(): Partial<Credentials>;
  save(patch: Partial<Credentials>): void;
  clear(): void;
  hasTrading212(): boolean;
  hasAlpaca(): boolean;
}
