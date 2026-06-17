"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { useFavorites } from "@/components/providers/favorites-provider";
import { useLang } from "@/components/providers/language-provider";
import { Photo } from "@/components/ui/photo";
import { priceLabel } from "@/lib/listing-format";
import { formatNumber } from "@/lib/i18n";
import type { PropertyDTO } from "@/lib/types";

interface PropertyCardProps {
  property: PropertyDTO;
  hovered?: boolean;
  onHover?: (id: string | null) => void;
}

export function PropertyCard({ property, hovered, onHover }: PropertyCardProps) {
  const { lang } = useLang();
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const router = useRouter();

  const fav = isFavorite(property.id);
  const t = TEXT[lang];

  async function onFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push(`/login?from=/property/${property.id}`);
      return;
    }
    try {
      await toggle(property.id);
    } catch {
      /* optimistic toggle reverts itself */
    }
  }

  return (
    <Link
      href={`/property/${property.id}`}
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
      onFocus={() => onHover?.(property.id)}
      onBlur={() => onHover?.(null)}
      className={`group block overflow-hidden rounded-3xl border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        hovered ? "border-earth-900 shadow-lg" : "border-sand-200"
      }`}
    >
      <div className="relative">
        <Photo photo={property.photos[0]} className="h-40" showLabel={false} />
        {property.listingType === "rent" && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-earth-900">
            {t.forRent}
          </span>
        )}
        <button
          onClick={onFavorite}
          aria-label={fav ? t.unsave : t.save}
          aria-pressed={fav}
          className="absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-earth-700 transition-colors hover:text-coral-600"
        >
          <Heart
            className={`h-4 w-4 transition-all ${fav ? "fill-coral-500 text-coral-500" : ""}`}
          />
        </button>
      </div>
      <div className="p-4">
        <p className="num text-lg font-extrabold">
          {priceLabel(property.price, property.listingType, lang)}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-1 text-xs text-earth-500">
          <span className="num">{property.bedrooms}</span> {t.bd}
          <span className="text-sand-200">·</span>
          <span className="num">{property.bathrooms}</span> {t.ba}
          <span className="text-sand-200">·</span>
          <span className="num">{formatNumber(property.sqft, lang)}</span> sqft
        </p>
        <p className="mt-1 truncate text-xs font-medium text-earth-700">
          {property.address.line1}, {property.address.neighborhood}
        </p>
      </div>
    </Link>
  );
}

const TEXT = {
  en: { bd: "bd", ba: "ba", save: "Save home", unsave: "Remove from saved", forRent: "For rent" },
  es: { bd: "hab", ba: "baños", save: "Guardar", unsave: "Quitar de guardados", forRent: "En alquiler" },
} as const;
