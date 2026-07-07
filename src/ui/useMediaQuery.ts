import { useEffect, useState } from 'react';

/** Subscribe to a CSS media query (SSR/test-safe). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof matchMedia === 'undefined' ? false : matchMedia(query).matches,
  );

  useEffect(() => {
    if (typeof matchMedia === 'undefined') {
      return undefined;
    }
    const mql = matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
