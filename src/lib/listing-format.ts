import { formatPrice, type Lang } from "./i18n";
import type { ListingType, PropertyType } from "./types";

/** Compact price for map pins: "$485K", "$1.2M", or "$2,400/mo" for rentals. */
export function compactPrice(
  value: number,
  listingType: ListingType,
  lang: Lang,
): string {
  if (listingType === "rent") {
    return `${formatPrice(value, lang)}${lang === "es" ? "/mes" : "/mo"}`;
  }
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}K`;
  }
  return formatPrice(value, lang);
}

/** Full price label with rental suffix. */
export function priceLabel(
  value: number,
  listingType: ListingType,
  lang: Lang,
): string {
  const base = formatPrice(value, lang);
  if (listingType === "rent") return `${base}${lang === "es" ? "/mes" : "/mo"}`;
  return base;
}

export const PROPERTY_TYPE_LABEL: Record<PropertyType, { en: string; es: string }> = {
  house: { en: "House", es: "Casa" },
  condo: { en: "Condo", es: "Condominio" },
  townhouse: { en: "Townhouse", es: "Casa adosada" },
  apartment: { en: "Apartment", es: "Apartamento" },
};

export const AMENITY_LABEL: Record<string, { en: string; es: string }> = {
  backyard: { en: "Backyard", es: "Jardín" },
  garage: { en: "Garage", es: "Garaje" },
  pool: { en: "Pool", es: "Piscina" },
  fireplace: { en: "Fireplace", es: "Chimenea" },
  ac: { en: "A/C", es: "Aire ac." },
  petFriendly: { en: "Pet-friendly", es: "Acepta mascotas" },
  renovated: { en: "Renovated", es: "Renovada" },
  view: { en: "View", es: "Vistas" },
};
