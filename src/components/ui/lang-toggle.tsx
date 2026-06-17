"use client";

import { useLang } from "@/components/providers/language-provider";
import type { Lang } from "@/lib/i18n";

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex overflow-hidden rounded-full border border-sand-200 text-xs font-bold">
      {(["en", "es"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`px-3 py-1.5 uppercase transition-colors ${
            lang === l
              ? "bg-coral-500 text-white"
              : "text-earth-500 hover:text-earth-900"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
