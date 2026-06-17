"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * SSR-safe media query hook via useSyncExternalStore: server snapshot is false
 * (matches first client render → no hydration mismatch), then it tracks the
 * live match without a setState-in-effect.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    [query],
  );
  const getSnapshot = useCallback(
    () => window.matchMedia(query).matches,
    [query],
  );
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

/** Tailwind `lg` breakpoint (≥1024px). */
export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}
