export type Lang = "en" | "es";

/** A bilingual copy block: identical shape in both languages, written by hand. */
export type Dict<T> = { en: T; es: T };

export const LANG_STORAGE_KEY = "nesthunt-lang";

export function detectLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
}

/** Locale-aware price/number formatting (USD), with tabular display in the UI. */
export function formatPrice(value: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US").format(value);
}
