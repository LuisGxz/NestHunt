"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useCopy } from "@/components/providers/language-provider";
import type { Dict } from "@/lib/i18n";

export function RoleBadge() {
  const { user } = useAuth();
  const t = useCopy(COPY);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  if (!user) return null;
  const isAgent = user.role === "agent";
  const can = isAgent ? t.agentCan : t.buyerCan;
  const cannot = isAgent ? t.agentCant : t.buyerCant;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full bg-coral-50 px-3 py-1.5 text-xs font-bold text-coral-600 transition-colors hover:bg-coral-100"
      >
        <ShieldCheck className="h-3.5 w-3.5" />
        {t.demo} · {isAgent ? t.agent : t.buyer}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-sand-200 bg-white p-4 shadow-xl">
          <p className="text-sm font-bold">{t.youAre} {isAgent ? t.agent : t.buyer}</p>
          <p className="mt-0.5 text-xs text-earth-500">{t.rbacNote}</p>
          <ul className="mt-3 space-y-1.5">
            {can.map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-600" />
                <span>{c}</span>
              </li>
            ))}
            {cannot.map((c) => (
              <li key={c} className="flex items-start gap-2 text-sm text-earth-400">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-coral-500" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

const COPY: Dict<{
  demo: string; agent: string; buyer: string; youAre: string; rbacNote: string;
  agentCan: string[]; agentCant: string[]; buyerCan: string[]; buyerCant: string[];
}> = {
  en: {
    demo: "Demo", agent: "Agent", buyer: "Buyer", youAre: "You're signed in as an",
    rbacNote: "Role-based access controls what each account can do.",
    agentCan: ["Publish, edit and delete your own listings", "Set a listing's map location", "Save favorites too"],
    agentCant: ["Edit or delete another agent's listings"],
    buyerCan: ["Search and filter on the map", "Open listing details", "Save and revisit favorites"],
    buyerCant: ["Publish or manage listings (that's an agent)"],
  },
  es: {
    demo: "Demo", agent: "Agente", buyer: "Comprador", youAre: "Estás dentro como",
    rbacNote: "El control por roles define qué puede hacer cada cuenta.",
    agentCan: ["Publicar, editar y borrar tus propiedades", "Fijar la ubicación en el mapa", "También guardar favoritos"],
    agentCant: ["Editar o borrar propiedades de otro agente"],
    buyerCan: ["Buscar y filtrar en el mapa", "Abrir el detalle de propiedades", "Guardar y revisitar favoritos"],
    buyerCant: ["Publicar o gestionar propiedades (eso es del agente)"],
  },
};
