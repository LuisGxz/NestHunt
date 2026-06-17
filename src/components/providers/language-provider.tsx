"use client";

import { useCallback, useEffect } from "react";
import { useSyncExternalStore } from "react";
import {
  type Dict,
  type Lang,
  LANG_STORAGE_KEY,
  detectLang,
} from "@/lib/i18n";

/**
 * Language lives in a tiny external store read via useSyncExternalStore. This
 * gives an SSR-stable snapshot ("en") that matches the first client render
 * (no hydration mismatch) while letting us hydrate from localStorage in an
 * effect without a setState-in-effect — the store notifies subscribers itself.
 */
let currentLang: Lang = "en";
let initialized = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot(): Lang {
  return currentLang;
}

function getServerSnapshot(): Lang {
  return "en";
}

function writeLang(next: Lang) {
  if (next === currentLang && initialized) return;
  currentLang = next;
  if (typeof document !== "undefined") document.documentElement.lang = next;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  emit();
}

function hydrateOnce() {
  if (initialized) return;
  initialized = true;
  let next: Lang = "en";
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY) as Lang | null;
    next = stored === "en" || stored === "es" ? stored : detectLang();
  } catch {
    next = detectLang();
  }
  if (next !== currentLang) {
    currentLang = next;
    if (typeof document !== "undefined") document.documentElement.lang = next;
    emit();
  }
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    hydrateOnce();
  }, []);
  return <>{children}</>;
}

interface LanguageHook {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
}

export function useLang(): LanguageHook {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setLang = useCallback((next: Lang) => writeLang(next), []);
  const toggle = useCallback(
    () => writeLang(currentLang === "en" ? "es" : "en"),
    [],
  );
  return { lang, setLang, toggle };
}

/** Pick the active-language slice of a bilingual copy block. */
export function useCopy<T>(dict: Dict<T>): T {
  const { lang } = useLang();
  return dict[lang];
}
