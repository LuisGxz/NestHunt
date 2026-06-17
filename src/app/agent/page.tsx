"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Building2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useCopy, useLang } from "@/components/providers/language-provider";
import { useTour } from "@/components/providers/tour-provider";
import { AGENT_TOUR } from "@/lib/demo-content";
import { apiFetch } from "@/lib/api-client";
import { Photo } from "@/components/ui/photo";
import { CardSkeletonGrid } from "@/components/search/card-skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { priceLabel } from "@/lib/listing-format";
import type { Dict } from "@/lib/i18n";
import type { PropertyDTO } from "@/lib/types";

export default function AgentPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const t = useCopy(COPY);
  const { lang } = useLang();

  const [items, setItems] = useState<PropertyDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const { start } = useTour();

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "agent")) {
      router.replace("/login?from=/agent");
    }
  }, [authLoading, user, router]);

  // First-visit tour once listings have rendered.
  useEffect(() => {
    if (loading || user?.role !== "agent") return;
    const id = setTimeout(() => start("agent", AGENT_TOUR[lang]), 700);
    return () => clearTimeout(id);
  }, [loading, user, start, lang]);

  // Retry handler (event-driven) — may reset loading synchronously.
  const load = () => {
    setLoading(true);
    setError(false);
    apiFetch<{ items: PropertyDTO[] }>("/api/properties/mine")
      .then((r) => setItems(r.items))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  // Initial fetch — state only updates after the await (no setState-in-effect).
  useEffect(() => {
    if (user?.role !== "agent") return;
    let active = true;
    apiFetch<{ items: PropertyDTO[] }>("/api/properties/mine")
      .then((r) => active && setItems(r.items))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user]);

  async function onDelete(id: string) {
    if (!confirm(t.confirmDelete)) return;
    setDeleting(id);
    try {
      await apiFetch(`/api/properties/${id}`, { method: "DELETE" });
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch {
      /* leave list as-is */
    } finally {
      setDeleting(null);
    }
  }

  if (authLoading || !user || user.role !== "agent") {
    return (
      <main className="mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <CardSkeletonGrid count={3} />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-6 w-6 text-coral-600" />
          <h1 className="text-2xl font-extrabold tracking-tight">{t.title}</h1>
        </div>
        <Link
          href="/agent/new"
          data-tour="new-listing"
          className="flex items-center gap-1.5 rounded-full bg-coral-500 px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-coral-600 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">{t.newListing}</span>
        </Link>
      </div>

      {loading ? (
        <CardSkeletonGrid count={3} />
      ) : error ? (
        <ErrorState title={t.errorTitle} message={t.errorMsg} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={t.emptyTitle}
          message={t.emptyMsg}
          action={
            <Link
              href="/agent/new"
              className="inline-flex items-center gap-2 rounded-full bg-earth-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:bg-earth-700 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              {t.newListing}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <div
              key={p.id}
              data-tour={i === 0 ? "listing-card" : undefined}
              className="overflow-hidden rounded-3xl border border-sand-200 bg-white"
            >
              <Link href={`/property/${p.id}`} className="block">
                <div className="relative">
                  <Photo photo={p.photos[0]} className="h-36" showLabel={false} />
                  <span
                    className={`absolute left-3 top-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      p.status === "published"
                        ? "bg-sage-600 text-white"
                        : "bg-earth-900/80 text-white"
                    }`}
                  >
                    {p.status === "published" ? (
                      <Eye className="h-3 w-3" />
                    ) : (
                      <EyeOff className="h-3 w-3" />
                    )}
                    {p.status === "published" ? t.published : t.draft}
                  </span>
                </div>
              </Link>
              <div className="p-4">
                <p className="num font-extrabold">
                  {priceLabel(p.price, p.listingType, lang)}
                </p>
                <p className="mt-0.5 truncate text-xs text-earth-500">
                  {p.address.line1}, {p.address.neighborhood}
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/agent/${p.id}/edit`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-sand-200 py-2 text-xs font-bold transition-colors hover:border-earth-400"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {t.edit}
                  </Link>
                  <button
                    onClick={() => onDelete(p.id)}
                    disabled={deleting === p.id}
                    className="grid h-9 w-9 place-items-center rounded-full border border-sand-200 text-earth-500 transition-colors hover:border-coral-500 hover:text-coral-600 disabled:opacity-50"
                    aria-label={t.delete}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

const COPY: Dict<{
  title: string; newListing: string; published: string; draft: string;
  edit: string; delete: string; confirmDelete: string;
  emptyTitle: string; emptyMsg: string; errorTitle: string; errorMsg: string;
}> = {
  en: {
    title: "My listings", newListing: "New listing", published: "Published", draft: "Draft",
    edit: "Edit", delete: "Delete", confirmDelete: "Delete this listing? This can't be undone.",
    emptyTitle: "No listings yet", emptyMsg: "Publish your first property — set its location on the map, add details, and it'll appear in search for buyers.",
    errorTitle: "Couldn't load your listings", errorMsg: "Please try again in a moment.",
  },
  es: {
    title: "Mis propiedades", newListing: "Nueva propiedad", published: "Publicada", draft: "Borrador",
    edit: "Editar", delete: "Eliminar", confirmDelete: "¿Eliminar esta propiedad? No se puede deshacer.",
    emptyTitle: "Aún no tienes propiedades", emptyMsg: "Publica tu primera propiedad — fija su ubicación en el mapa, añade detalles y aparecerá en la búsqueda para compradores.",
    errorTitle: "No se pudieron cargar tus propiedades", errorMsg: "Inténtalo de nuevo en un momento.",
  },
};
