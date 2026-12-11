import { useSyncExternalStore } from 'react';

export const MOBILE_QUERY = '(max-width: 639.98px)';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Phones get the iOS-style layout (same breakpoint as Tailwind's `sm`). */
export const useIsMobile = () => useMediaQuery(MOBILE_QUERY);

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

export const isMobileNow = () => window.matchMedia(MOBILE_QUERY).matches;

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
