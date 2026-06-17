"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export function FilterPopover({
  label,
  active,
  children,
}: {
  label: React.ReactNode;
  active?: boolean;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
          active
            ? "border-earth-900 bg-earth-900 text-white"
            : "border-sand-200 bg-white hover:border-earth-400"
        }`}
      >
        {label}
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-64 rounded-2xl border border-sand-200 bg-white p-4 shadow-xl">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
