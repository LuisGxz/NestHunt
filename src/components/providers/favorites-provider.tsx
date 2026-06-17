"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiFetch } from "@/lib/api-client";
import { useAuth } from "./auth-provider";

interface FavoritesContextValue {
  ids: Set<string>;
  isFavorite: (propertyId: string) => boolean;
  /** Optimistically toggles; reverts on error. Returns the new state. */
  toggle: (propertyId: string) => Promise<boolean>;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [owner, setOwner] = useState<string | null>(null);

  // Reset cached favorites when the signed-in user changes — adjusting state
  // during render (React's recommended pattern), not in an effect.
  const currentOwner = user?.id ?? null;
  if (owner !== currentOwner) {
    setOwner(currentOwner);
    setIds(new Set());
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    apiFetch<{ ids: string[] }>("/api/favorites/ids")
      .then((r) => active && setIds(new Set(r.ids)))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const isFavorite = useCallback(
    (propertyId: string) => ids.has(propertyId),
    [ids],
  );

  const toggle = useCallback(
    async (propertyId: string) => {
      const wasFav = ids.has(propertyId);
      const next = new Set(ids);
      if (wasFav) next.delete(propertyId);
      else next.add(propertyId);
      setIds(next);

      try {
        if (wasFav) {
          await apiFetch(`/api/favorites/${propertyId}`, { method: "DELETE" });
        } else {
          await apiFetch("/api/favorites", {
            method: "POST",
            body: JSON.stringify({ propertyId }),
          });
        }
        return !wasFav;
      } catch (err) {
        setIds(ids); // revert
        throw err;
      }
    },
    [ids],
  );

  const value = useMemo(
    () => ({ ids, isFavorite, toggle }),
    [ids, isFavorite, toggle],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx)
    throw new Error("useFavorites must be used within a FavoritesProvider");
  return ctx;
}
