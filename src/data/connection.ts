// Non-secret connection config: the worker proxy URL. Stored in localStorage so
// the user can set it from the Connect screen without rebuilding. Not a secret.

const KEY = 't212:proxyUrl';

export function getProxyUrl(): string {
  try {
    return localStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

export function setProxyUrl(value: string): void {
  try {
    const trimmed = value.trim().replace(/\/+$/, '');
    if (trimmed) {
      localStorage.setItem(KEY, trimmed);
    } else {
      localStorage.removeItem(KEY);
    }
  } catch {
    // ignore
  }
}
