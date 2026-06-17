/** Shared domain types used across server and client. */

export type Role = "user" | "agent";

export type ListingType = "sale" | "rent";

export const PROPERTY_TYPES = [
  "house",
  "condo",
  "townhouse",
  "apartment",
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const AMENITIES = [
  "backyard",
  "garage",
  "pool",
  "fireplace",
  "ac",
  "petFriendly",
  "renovated",
  "view",
] as const;

export type Amenity = (typeof AMENITIES)[number];

/** GeoJSON Point — [longitude, latitude] (MongoDB order). */
export interface GeoPoint {
  type: "Point";
  coordinates: [number, number];
}

/** A single listing photo. We render styled gradient placeholders with a label
 * (matching the design mockup) instead of hosting images — keeps the demo free
 * and on-brand. `gradient` keys a fixed palette defined on the client. */
export interface ListingPhoto {
  gradient: string;
  label: string;
}

export interface Address {
  line1: string;
  neighborhood: string;
  city: string;
  state: string;
  zip: string;
}

/** Public-facing user shape (never includes passwordHash). */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  agentTitle?: string;
}

/** Public-facing property shape returned by the API. */
export interface PropertyDTO {
  id: string;
  title: string;
  description: string;
  price: number;
  listingType: ListingType;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lotAcres?: number;
  yearBuilt?: number;
  renovatedYear?: number;
  address: Address;
  location: GeoPoint;
  amenities: Amenity[];
  photos: ListingPhoto[];
  status: "published" | "draft";
  agent: { id: string; name: string; agentTitle?: string };
  createdAt: string;
  updatedAt: string;
}
