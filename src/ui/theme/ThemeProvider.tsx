import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { ACCENTS, ThemeContext } from './theme';

const LS_DARK = 't212:dark';
const LS_ACCENT = 't212:accent';

function initialDark(): boolean {
  try {
    const saved = localStorage.getItem(LS_DARK);
    if (saved !== null) {
      return saved === '1';
    }
  } catch {
    // localStorage unavailable (private mode / SSR) — fall through to OS preference.
  }
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;
}

function initialAccent(): string {
  try {
    const saved = localStorage.getItem(LS_ACCENT);
    if (saved) {
      return saved;
    }
  } catch {
    // ignore
  }
  return ACCENTS[0];
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState<boolean>(initialDark);
  const [accent, setAccent] = useState<string>(initialAccent);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    try {
      localStorage.setItem(LS_DARK, dark ? '1' : '0');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
    try {
      localStorage.setItem(LS_ACCENT, accent);
    } catch {
      // ignore
    }
  }, [accent]);

  const value = useMemo(
    () => ({ dark, setDark, accent, setAccent, accentOptions: ACCENTS }),
    [dark, accent],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
