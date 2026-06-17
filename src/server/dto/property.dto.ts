import { z } from "zod";
import { AMENITIES, PROPERTY_TYPES } from "@/lib/types";

const photoSchema = z.object({
  gradient: z.string().min(1),
  label: z.string().min(1),
});

const addressSchema = z.object({
  line1: z.string().min(1, "Street address is required"),
  neighborhood: z.string().min(1, "Neighborhood is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(2, "State is required"),
  zip: z.string().min(3, "ZIP is required"),
});

const lng = z.number().min(-180).max(180);
const lat = z.number().min(-90).max(90);

/** Body for creating / fully editing a listing (agent only). */
export const propertyInputSchema = z.object({
  title: z.string().min(4, "Title must be at least 4 characters"),
  description: z.string().min(20, "Describe the property (min 20 characters)"),
  price: z.number().positive("Price must be greater than 0"),
  listingType: z.enum(["sale", "rent"]),
  propertyType: z.enum(PROPERTY_TYPES),
  bedrooms: z.number().int().min(0).max(20),
  bathrooms: z.number().min(0).max(20),
  sqft: z.number().int().positive("Square footage must be greater than 0"),
  lotAcres: z.number().min(0).optional(),
  yearBuilt: z.number().int().min(1800).max(2100).optional(),
  renovatedYear: z.number().int().min(1800).max(2100).optional(),
  address: addressSchema,
  lng,
  lat,
  amenities: z.array(z.enum(AMENITIES)).default([]),
  photos: z.array(photoSchema).default([]),
  status: z.enum(["published", "draft"]).default("published"),
});

export type PropertyInput = z.infer<typeof propertyInputSchema>;

export const propertyUpdateSchema = propertyInputSchema.partial();
export type PropertyUpdate = z.infer<typeof propertyUpdateSchema>;

/** Query params for the search endpoint. Coerced from strings (URL). */
export const propertySearchSchema = z.object({
  // map bounding box: south-west + north-east corners
  swLng: z.coerce.number().min(-180).max(180).optional(),
  swLat: z.coerce.number().min(-90).max(90).optional(),
  neLng: z.coerce.number().min(-180).max(180).optional(),
  neLat: z.coerce.number().min(-90).max(90).optional(),

  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minBeds: z.coerce.number().int().min(0).optional(),
  minBaths: z.coerce.number().min(0).optional(),
  listingType: z.enum(["sale", "rent"]).optional(),
  propertyType: z.enum(PROPERTY_TYPES).optional(),
  amenities: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(",").filter(Boolean) : undefined)),
  q: z.string().optional(),

  sort: z.enum(["newest", "priceAsc", "priceDesc"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type PropertySearch = z.infer<typeof propertySearchSchema>;
