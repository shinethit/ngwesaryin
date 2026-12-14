import { useSyncExternalStore } from 'react';

// [v7.7.3] Single-slot layout decisions (which column a moved card
// renders in) read the SAME breakpoints as the Tailwind md:/lg:
// classes, via matchMedia. useSyncExternalStore gives the correct
// value on first render (no phone-flash of rail content) and one
// shared subscription per query string.
const cache = new Map<string, MediaQueryList>();

function getMql(query: string): MediaQueryList | null {
  if (typeof window === 'undefined' || !window.matchMedia) return null;
  let mql = cache.get(query);
  if (!mql) {
    mql = window.matchMedia(query);
    cache.set(query, mql);
  }
  return mql;
}

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = getMql(query);
      if (!mql) return () => {};
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => getMql(query)?.matches ?? false,
    () => false,
  );
}

/** >= 768px: tablet + desktop bands (PR left rail exists). */
export function useIsTabletUp(): boolean {
  return useMediaQuery('(min-width: 768px)');
}

/** >= 1024px: desktop band (right rail exists, header Add). */
export function useIsDesktopUp(): boolean {
  return useMediaQuery('(min-width: 1024px)');
}
