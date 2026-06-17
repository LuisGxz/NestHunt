"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { HelpCircle, X, Sparkles, PlayCircle } from "lucide-react";
import { useCopy, useLang } from "@/components/providers/language-provider";
import { useTour } from "@/components/providers/tour-provider";
import { SCENARIOS, SEARCH_TOUR, AGENT_TOUR } from "@/lib/demo-content";
import type { Dict } from "@/lib/i18n";

export function HelpLauncher() {
  const [open, setOpen] = useState(false);
  const t = useCopy(COPY);
  const { lang } = useLang();
  const { start } = useTour();
  const pathname = usePathname();
  const sc = SCENARIOS[lang];

  // Which tour (if any) applies to the current page.
  const tour = pathname === "/"
    ? { id: "search", steps: SEARCH_TOUR[lang] }
    : pathname === "/agent"
      ? { id: "agent", steps: AGENT_TOUR[lang] }
      : null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label={t.help}
        className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-white text-earth-700 shadow-lg ring-1 ring-sand-200 transition-transform hover:scale-105 active:scale-95"
      >
        <HelpCircle className="h-6 w-6" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-earth-900/40 p-0 sm:items-center sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{t.title}</h2>
              <button
                onClick={() => setOpen(false)}
                aria-label={t.close}
                className="grid h-8 w-8 place-items-center rounded-full text-earth-400 transition-colors hover:bg-sand-100 hover:text-earth-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Cross-role aha, surfaced first */}
            <div className="rounded-2xl bg-coral-50 p-4">
              <p className="flex items-center gap-1.5 text-sm font-bold text-coral-600">
                <Sparkles className="h-4 w-4" />
                {sc.ahaTitle}
              </p>
              <p className="mt-1 text-sm text-earth-700">{sc.ahaBody}</p>
            </div>

            <Scenario title={sc.buyerTitle} items={sc.buyer} />
            <Scenario title={sc.agentTitle} items={sc.agent} />

            {tour && (
              <button
                onClick={() => {
                  start(tour.id, tour.steps, { force: true });
                  setOpen(false);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-earth-900 py-3 text-sm font-bold text-white transition-transform active:scale-[0.98] hover:bg-earth-700"
              >
                <PlayCircle className="h-4 w-4" />
                {t.replay}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Scenario({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-5">
      <h3 className="text-sm font-extrabold">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((it) => (
          <li key={it} className="flex gap-2 text-sm text-earth-600">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral-500" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const COPY: Dict<{ help: string; title: string; close: string; replay: string }> = {
  en: {
    help: "How to explore",
    title: "How to explore NestHunt",
    close: "Close",
    replay: "Replay the tour on this page",
  },
  es: {
    help: "Cómo explorar",
    title: "Cómo explorar NestHunt",
    close: "Cerrar",
    replay: "Repetir el tour de esta página",
  },
};
