import type { ListingType, PropertyType } from "./types";
import type { MapBounds } from "@/components/map/property-map";

export interface SearchFilters {
  listingType?: ListingType;
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  propertyType?: PropertyType;
  amenities: string[];
  sort: "newest" | "priceAsc" | "priceDesc";
}

export const EMPTY_FILTERS: SearchFilters = { amenities: [], sort: "newest" };

export function activeFilterCount(f: SearchFilters): number {
  let n = 0;
  if (f.listingType) n++;
  if (f.minPrice || f.maxPrice) n++;
  if (f.minBeds) n++;
  if (f.propertyType) n++;
  n += f.amenities.length;
  return n;
}

export function buildSearchParams(
  f: SearchFilters,
  opts: { bounds?: MapBounds | null; page?: number; limit?: number } = {},
): string {
  const p = new URLSearchParams();
  if (f.listingType) p.set("listingType", f.listingType);
  if (f.minPrice) p.set("minPrice", String(f.minPrice));
  if (f.maxPrice) p.set("maxPrice", String(f.maxPrice));
  if (f.minBeds) p.set("minBeds", String(f.minBeds));
  if (f.propertyType) p.set("propertyType", f.propertyType);
  if (f.amenities.length) p.set("amenities", f.amenities.join(","));
  p.set("sort", f.sort);
  if (opts.bounds) {
    p.set("swLng", opts.bounds.swLng.toFixed(6));
    p.set("swLat", opts.bounds.swLat.toFixed(6));
    p.set("neLng", opts.bounds.neLng.toFixed(6));
    p.set("neLat", opts.bounds.neLat.toFixed(6));
  }
  if (opts.page) p.set("page", String(opts.page));
  if (opts.limit) p.set("limit", String(opts.limit));
  return p.toString();
}
