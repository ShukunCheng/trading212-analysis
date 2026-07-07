import { createContext, useContext } from 'react';

// Accent swatches offered in Settings (design parity). The active accent
// overrides the --accent token at the document root.
export const ACCENTS = ['#0A84FF', '#5856D6', '#34C759', '#FF9500', '#AF52DE', '#FF3B30'] as const;

export interface ThemeValue {
  dark: boolean;
  setDark: (v: boolean) => void;
  accent: string;
  setAccent: (v: string) => void;
  accentOptions: readonly string[];
}

export const ThemeContext = createContext<ThemeValue | null>(null);

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (ctx === null) {
    throw new Error('useTheme must be used within <ThemeProvider>');
  }
  return ctx;
}
