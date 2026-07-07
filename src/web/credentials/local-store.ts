import type { CredentialStore, Credentials } from '../../core/credentials/types';

// localStorage-backed BYOK credential store. Never logs or transmits keys (they
// only leave the device as Authorization / APCA-* headers to the upstream API
// or the user's own proxy).

const NS = 't212:cred:';
const K = {
  t212Key: `${NS}t212Key`,
  t212Env: `${NS}t212Env`,
  alpacaKeyId: `${NS}alpacaKeyId`,
  alpacaSecret: `${NS}alpacaSecret`,
  alpacaEnv: `${NS}alpacaEnv`,
} as const;

function get(key: string): string {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function set(key: string, value: string): void {
  try {
    if (value) {
      localStorage.setItem(key, value);
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // localStorage unavailable (private mode) — silently no-op.
  }
}

export const credentialStore: CredentialStore = {
  load(): Partial<Credentials> {
    return {
      trading212Key: get(K.t212Key),
      trading212Env: get(K.t212Env) === 'live' ? 'live' : 'demo',
      alpacaKeyId: get(K.alpacaKeyId),
      alpacaSecret: get(K.alpacaSecret),
      alpacaEnv: get(K.alpacaEnv) === 'live' ? 'live' : 'paper',
    };
  },
  save(patch: Partial<Credentials>): void {
    if (patch.trading212Key !== undefined) {
      set(K.t212Key, patch.trading212Key.trim());
    }
    if (patch.trading212Env !== undefined) {
      set(K.t212Env, patch.trading212Env);
    }
    if (patch.alpacaKeyId !== undefined) {
      set(K.alpacaKeyId, patch.alpacaKeyId.trim());
    }
    if (patch.alpacaSecret !== undefined) {
      set(K.alpacaSecret, patch.alpacaSecret.trim());
    }
    if (patch.alpacaEnv !== undefined) {
      set(K.alpacaEnv, patch.alpacaEnv);
    }
  },
  clear(): void {
    for (const key of Object.values(K)) {
      set(key, '');
    }
  },
  hasTrading212(): boolean {
    return get(K.t212Key).length > 0;
  },
  hasAlpaca(): boolean {
    return get(K.alpacaKeyId).length > 0 && get(K.alpacaSecret).length > 0;
  },
};
