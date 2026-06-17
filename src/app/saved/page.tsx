"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Search } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { useCopy } from "@/components/providers/language-provider";
import { apiFetch } from "@/lib/api-client";
import { PropertyCard } from "@/components/search/property-card";
import { CardSkeletonGrid } from "@/components/search/card-skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import type { Dict } from "@/lib/i18n";
import type { PropertyDTO } from "@/lib/types";

export default function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const { ids } = useFavorites();
  const router = useRouter();
  const t = useCopy(COPY);

  const [items, setItems] = useState<PropertyDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?from=/saved");
    }
  }, [authLoading, user, router]);

  // Retry handler (event-driven) — may reset loading synchronously.
  const load = () => {
    setLoading(true);
    setError(false);
    apiFetch<{ items: PropertyDTO[] }>("/api/favorites")
      .then((r) => setItems(r.items))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  // Initial fetch — state only updates after the await (no setState-in-effect).
  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{ items: PropertyDTO[] }>("/api/favorites")
      .then((r) => active && setItems(r.items))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [user]);

  // Re-filter locally when a card is un-saved so the list stays in sync.
  const visible = items.filter((p) => ids.has(p.id));

  if (authLoading || !user) {
    return (
      <main className="mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <CardSkeletonGrid />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-2.5">
        <Heart className="h-6 w-6 fill-coral-500 text-coral-500" />
        <h1 className="text-2xl font-extrabold tracking-tight">{t.title}</h1>
        {!loading && !error && visible.length > 0 && (
          <span className="num rounded-full bg-sand-100 px-2.5 py-0.5 text-sm font-bold text-earth-500">
            {visible.length}
          </span>
        )}
      </div>

      {loading ? (
        <CardSkeletonGrid />
      ) : error ? (
        <ErrorState title={t.errorTitle} message={t.errorMsg} onRetry={load} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t.emptyTitle}
          message={t.emptyMsg}
          action={
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-earth-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:bg-earth-700 active:scale-[0.98]"
            >
              <Search className="h-4 w-4" />
              {t.browse}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      )}
    </main>
  );
}

const COPY: Dict<{
  title: string;
  emptyTitle: string;
  emptyMsg: string;
  browse: string;
  errorTitle: string;
  errorMsg: string;
}> = {
  en: {
    title: "Saved homes",
    emptyTitle: "No saved homes yet",
    emptyMsg:
      "Tap the heart on any listing to save it here. Your favorites sync across the map and detail pages.",
    browse: "Browse listings",
    errorTitle: "Couldn't load your saved homes",
    errorMsg: "Please try again in a moment.",
  },
  es: {
    title: "Casas guardadas",
    emptyTitle: "Aún no tienes casas guardadas",
    emptyMsg:
      "Toca el corazón en cualquier propiedad para guardarla aquí. Tus favoritos se sincronizan en el mapa y el detalle.",
    browse: "Explorar propiedades",
    errorTitle: "No se pudieron cargar tus guardados",
    errorMsg: "Inténtalo de nuevo en un momento.",
  },
};
