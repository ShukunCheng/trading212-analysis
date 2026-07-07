import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement matchMedia, which ThemeProvider reads for the initial
// color-scheme preference. Provide a minimal stub.
const noop = (): void => undefined;
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: noop,
      removeEventListener: noop,
      addListener: noop,
      removeListener: noop,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}
