"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { List, MapIcon, SearchX } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { useIsDesktop } from "@/lib/use-media-query";
import { useLang } from "@/components/providers/language-provider";
import { useTour } from "@/components/providers/tour-provider";
import { SEARCH_TOUR } from "@/lib/demo-content";
import type { MapBounds } from "@/components/map/property-map";
import { FilterBar } from "./filter-bar";
import { PropertyCard } from "./property-card";
import { CardSkeletonGrid } from "./card-skeleton";
import { EmptyState, ErrorState, Spinner } from "@/components/ui/states";
import {
  type SearchFilters,
  EMPTY_FILTERS,
  buildSearchParams,
} from "@/lib/search-filters";
import type { PropertyDTO } from "@/lib/types";
import type { SearchResult } from "@/server/services/property.service";

const PropertyMap = dynamic(() => import("@/components/map/property-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-sand-100">
      <Spinner className="h-7 w-7" />
    </div>
  ),
});

const LIMIT = 12;

export function SearchPage({ initial }: { initial: SearchResult }) {
  const { lang } = useLang();
  const t = COPY[lang];

  const [filters, setFilters] = useState<SearchFilters>(EMPTY_FILTERS);
  const [bounds, setBounds] = useState<MapBounds | null>(null);
  const [items, setItems] = useState<PropertyDTO[]>(initial.items);
  const [total, setTotal] = useState(initial.total);
  const [pages, setPages] = useState(initial.pages);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const isDesktop = useIsDesktop();
  // Mount the map only when actually visible — a display:none map reports a
  // zero-size viewport and would wipe the results.
  const mapVisible = isDesktop || mobileView === "map";

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reqRef = useRef(0);
  const { start } = useTour();

  // Auto-start the first-visit tour once the page (and map) have settled. The
  // delayed call also keeps setState out of the synchronous effect body.
  useEffect(() => {
    const id = setTimeout(() => start("search", SEARCH_TOUR[lang]), 900);
    return () => clearTimeout(id);
  }, [start, lang]);

  const query = useMemo(
    () => buildSearchParams(filters, { bounds, page: 1, limit: LIMIT }),
    [filters, bounds],
  );

  const runSearch = useCallback(
    async (q: string) => {
      const reqId = ++reqRef.current;
      setLoading(true);
      setError(false);
      try {
        const res = await apiFetch<SearchResult>(`/api/properties?${q}`);
        if (reqId !== reqRef.current) return; // stale
        setItems(res.items);
        setTotal(res.total);
        setPages(res.pages);
        setPage(1);
      } catch {
        if (reqId !== reqRef.current) return;
        setError(true);
      } finally {
        if (reqId === reqRef.current) setLoading(false);
      }
    },
    [],
  );

  // Debounced search whenever filters or map bounds change.
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => void runSearch(query), 280);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, runSearch]);

  const loadMore = useCallback(async () => {
    const next = page + 1;
    setLoadingMore(true);
    try {
      const q = buildSearchParams(filters, { bounds, page: next, limit: LIMIT });
      const res = await apiFetch<SearchResult>(`/api/properties?${q}`);
      setItems((prev) => [...prev, ...res.items]);
      setPage(next);
    } catch {
      /* keep current results */
    } finally {
      setLoadingMore(false);
    }
  }, [page, filters, bounds]);

  const showSkeletons = loading && items.length === 0;

  return (
    <main className="flex-1">
      {/* Filter bar */}
      <div
        data-tour="filters"
        className="sticky top-[57px] z-40 border-b border-sand-200 bg-sand-50/95 backdrop-blur"
      >
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 py-3 sm:px-6">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            resultCount={total}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-2">
          {/* List column */}
          <section
            className={`${mobileView === "map" ? "hidden" : "block"} lg:block`}
          >
            {showSkeletons ? (
              <CardSkeletonGrid />
            ) : error ? (
              <ErrorState
                title={t.errorTitle}
                message={t.errorMsg}
                onRetry={() => void runSearch(query)}
                retryLabel={t.retry}
              />
            ) : items.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title={t.emptyTitle}
                message={t.emptyMsg}
                action={
                  <button
                    onClick={() => setFilters(EMPTY_FILTERS)}
                    className="rounded-full bg-earth-900 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:bg-earth-700 active:scale-[0.98]"
                  >
                    {t.clearFilters}
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {items.map((p, i) => (
                    <div
                      key={p.id}
                      data-tour={i === 0 ? "first-card" : undefined}
                    >
                      <PropertyCard
                        property={p}
                        hovered={hoveredId === p.id}
                        onHover={setHoveredId}
                      />
                    </div>
                  ))}
                </div>
                {page < pages && (
                  <div className="mt-6 grid place-items-center">
                    <button
                      onClick={() => void loadMore()}
                      disabled={loadingMore}
                      className="flex items-center gap-2 rounded-full border border-sand-200 bg-white px-6 py-3 text-sm font-bold transition-colors hover:border-earth-400 disabled:opacity-60"
                    >
                      {loadingMore && <Spinner className="h-4 w-4" />}
                      {t.loadMore}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Map column */}
          <section
            data-tour="map"
            className={`${mobileView === "list" ? "hidden" : "block"} lg:block`}
          >
            <div className="nh-map-isolate sticky top-[120px] h-[calc(100vh-150px)] min-h-[420px] overflow-hidden rounded-3xl border border-sand-200">
              {mapVisible && (
                <PropertyMap
                  properties={items}
                  hoveredId={hoveredId}
                  onHoverProperty={setHoveredId}
                  onBoundsChange={setBounds}
                />
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Mobile list/map toggle */}
      <button
        onClick={() =>
          setMobileView((v) => (v === "list" ? "map" : "list"))
        }
        className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full bg-earth-900 px-5 py-3 text-xs font-bold text-white shadow-lg lg:hidden"
      >
        {mobileView === "list" ? (
          <>
            <MapIcon className="h-4 w-4" />
            {t.showMap}
          </>
        ) : (
          <>
            <List className="h-4 w-4" />
            {t.showList}
          </>
        )}
      </button>
    </main>
  );
}

const COPY = {
  en: {
    loadMore: "Show more homes",
    showMap: "Map",
    showList: "List",
    emptyTitle: "No homes in this area",
    emptyMsg:
      "Try zooming out, panning the map, or clearing a filter — listings will appear as you explore.",
    clearFilters: "Clear filters",
    errorTitle: "Couldn't load listings",
    errorMsg: "Something interrupted the search. Give it another try.",
    retry: "Retry search",
  },
  es: {
    loadMore: "Ver más propiedades",
    showMap: "Mapa",
    showList: "Lista",
    emptyTitle: "No hay propiedades en esta zona",
    emptyMsg:
      "Aleja el mapa, muévelo o quita un filtro — las propiedades aparecen al explorar.",
    clearFilters: "Limpiar filtros",
    errorTitle: "No se pudieron cargar las propiedades",
    errorMsg: "Algo interrumpió la búsqueda. Inténtalo de nuevo.",
    retry: "Reintentar",
  },
} as const;
