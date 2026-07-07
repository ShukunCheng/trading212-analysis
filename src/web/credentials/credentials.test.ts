import { afterEach, describe, expect, it } from 'vitest';
import { credentialStore } from './local-store';

afterEach(() => credentialStore.clear());

describe('credentialStore', () => {
  it('saves and loads keys', () => {
    credentialStore.save({
      trading212Key: 'ro-key',
      trading212Env: 'live',
      alpacaKeyId: 'id',
      alpacaSecret: 'sec',
    });
    const c = credentialStore.load();
    expect(c.trading212Key).toBe('ro-key');
    expect(c.trading212Env).toBe('live');
    expect(credentialStore.hasTrading212()).toBe(true);
    expect(credentialStore.hasAlpaca()).toBe(true);
  });

  it('clears keys and resets the environment to demo', () => {
    credentialStore.save({ trading212Key: 'x', alpacaKeyId: 'a', alpacaSecret: 'b' });
    credentialStore.clear();
    expect(credentialStore.hasTrading212()).toBe(false);
    expect(credentialStore.hasAlpaca()).toBe(false);
    expect(credentialStore.load().trading212Env).toBe('demo');
  });

  it('requires both id and secret for Alpaca', () => {
    credentialStore.save({ alpacaKeyId: 'only-id' });
    expect(credentialStore.hasAlpaca()).toBe(false);
  });
});
