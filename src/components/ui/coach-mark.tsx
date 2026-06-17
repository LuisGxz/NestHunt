"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useTour } from "@/components/providers/tour-provider";
import { useCopy } from "@/components/providers/language-provider";
import type { Dict } from "@/lib/i18n";

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 8;

export function CoachMark() {
  const { activeId, steps, index, next, prev, skip } = useTour();
  const t = useCopy(COPY);
  const [rect, setRect] = useState<Rect | null>(null);

  const step = activeId ? steps[index] : null;

  useEffect(() => {
    if (!step) return;

    let raf = 0;
    const measure = () => {
      const el = document.querySelector<HTMLElement>(
        `[data-tour="${step.target}"]`,
      );
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      el.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };

    // rAF so the measure (and its setState) runs in a callback, not synchronously
    // in the effect body.
    raf = requestAnimationFrame(measure);
    const onChange = () => requestAnimationFrame(measure);
    window.addEventListener("scroll", onChange, true);
    window.addEventListener("resize", onChange);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onChange, true);
      window.removeEventListener("resize", onChange);
    };
  }, [step]);

  if (!step) return null;

  const last = index === steps.length - 1;

  // Card placement: keep the card fully on-screen. Prefer just below the
  // target, then just above; otherwise clamp into the viewport (handles tall
  // targets near the top, like the map column).
  let cardStyle: React.CSSProperties = {
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
  };
  if (rect) {
    const CARD_W = 320;
    const CARD_H = 220; // estimate for clamping
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.min(Math.max(12, rect.left), Math.max(12, vw - CARD_W - 12));
    const below = rect.top + rect.height + 12;
    const above = rect.top - CARD_H - 12;
    let top: number;
    if (below + CARD_H < vh) top = below;
    else if (above > 12) top = above;
    else top = Math.min(Math.max(12, rect.top), vh - CARD_H - 12);
    cardStyle = { top: Math.max(12, top), left };
  }

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true">
      {/* Spotlight: dim everything except the target hole */}
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl transition-all duration-300"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgba(51,48,43,0.55)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-earth-900/55" />
      )}

      {/* Click-catcher to skip on backdrop click (decorative; keyboard users
          use the Skip/close button on the card) */}
      <div
        className="absolute inset-0 h-full w-full cursor-default"
        onClick={skip}
        role="presentation"
      />

      {/* Step card */}
      <div
        className="absolute w-[320px] max-w-[calc(100vw-24px)] rounded-2xl border border-sand-200 bg-white p-5 shadow-2xl"
        style={cardStyle}
      >
        <button
          onClick={skip}
          aria-label={t.skip}
          className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full text-earth-400 transition-colors hover:bg-sand-100 hover:text-earth-900"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="pr-6 text-base font-extrabold">{step.title}</p>
        <p className="mt-1.5 text-sm text-earth-600">{step.body}</p>
        {step.tip && (
          <p className="mt-2 rounded-xl bg-coral-50 px-3 py-2 text-xs font-medium text-coral-600">
            {t.tryIt} {step.tip}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-5 bg-coral-500" : "w-1.5 bg-sand-200"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                onClick={prev}
                className="rounded-full px-3 py-1.5 text-sm font-semibold text-earth-500 transition-colors hover:text-earth-900"
              >
                {t.back}
              </button>
            )}
            <button
              onClick={next}
              className="rounded-full bg-earth-900 px-4 py-1.5 text-sm font-semibold text-white transition-transform active:scale-95 hover:bg-earth-700"
            >
              {last ? t.done : t.next}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const COPY: Dict<{
  next: string;
  back: string;
  done: string;
  skip: string;
  tryIt: string;
}> = {
  en: { next: "Next", back: "Back", done: "Got it", skip: "Skip tour", tryIt: "Try it:" },
  es: { next: "Siguiente", back: "Atrás", done: "Listo", skip: "Saltar tour", tryIt: "Pruébalo:" },
};
