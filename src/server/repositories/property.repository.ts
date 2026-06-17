import type { QueryFilter, SortOrder } from "mongoose";
import {
  Property,
  type PropertyDoc,
  type PropertyLean,
} from "@/server/models/property.model";
import type { PropertySearch, PropertyInput } from "@/server/dto/property.dto";

export interface PaginatedProperties {
  items: PropertyLean[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

/**
 * Builds the Mongo filter for a search. A bounding box (all four corners) adds
 * a `$geoWithin` clause backed by the 2dsphere index; everything else is a
 * plain indexed match. Only published listings are returned to the public.
 */
export function buildFilter(params: PropertySearch): QueryFilter<PropertyDoc> {
  const filter: Record<string, unknown> = { status: "published" };

  const { swLng, swLat, neLng, neLat } = params;
  if (
    swLng !== undefined &&
    swLat !== undefined &&
    neLng !== undefined &&
    neLat !== undefined
  ) {
    filter.location = {
      $geoWithin: {
        $box: [
          [swLng, swLat],
          [neLng, neLat],
        ],
      },
    };
  }

  if (params.listingType) filter.listingType = params.listingType;
  if (params.propertyType) filter.propertyType = params.propertyType;
  if (params.minBeds !== undefined) filter.bedrooms = { $gte: params.minBeds };
  if (params.minBaths !== undefined) filter.bathrooms = { $gte: params.minBaths };

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const price: Record<string, number> = {};
    if (params.minPrice !== undefined) price.$gte = params.minPrice;
    if (params.maxPrice !== undefined) price.$lte = params.maxPrice;
    filter.price = price;
  }

  if (params.amenities && params.amenities.length > 0) {
    filter.amenities = { $all: params.amenities };
  }

  if (params.q) {
    const rx = new RegExp(escapeRegex(params.q), "i");
    filter.$or = [
      { title: rx },
      { "address.neighborhood": rx },
      { "address.line1": rx },
      { "address.city": rx },
    ];
  }

  return filter as QueryFilter<PropertyDoc>;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildSort(sort: PropertySearch["sort"]): Record<string, SortOrder> {
  switch (sort) {
    case "priceAsc":
      return { price: 1 };
    case "priceDesc":
      return { price: -1 };
    default:
      return { createdAt: -1 };
  }
}

export const propertyRepository = {
  async search(params: PropertySearch): Promise<PaginatedProperties> {
    const filter = buildFilter(params);
    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      Property.find(filter)
        .sort(buildSort(params.sort))
        .skip(skip)
        .limit(params.limit)
        .populate("agent", "name agentTitle")
        .lean<PropertyLean[]>(),
      Property.countDocuments(filter),
    ]);

    return {
      items,
      total,
      page: params.page,
      limit: params.limit,
      pages: Math.max(1, Math.ceil(total / params.limit)),
    };
  },

  async findById(id: string): Promise<PropertyLean | null> {
    return Property.findById(id)
      .populate("agent", "name agentTitle")
      .lean<PropertyLean>();
  },

  async create(input: PropertyInput, agentId: string): Promise<PropertyLean> {
    const { lng, lat, ...rest } = input;
    const doc = await Property.create({
      ...rest,
      location: { type: "Point", coordinates: [lng, lat] },
      agent: agentId,
    });
    await doc.populate("agent", "name agentTitle");
    return doc.toObject() as PropertyLean;
  },

  async update(
    id: string,
    patch: Partial<PropertyInput>,
  ): Promise<PropertyLean | null> {
    const { lng, lat, ...rest } = patch;
    const update: Record<string, unknown> = { ...rest };
    if (lng !== undefined && lat !== undefined) {
      update.location = { type: "Point", coordinates: [lng, lat] };
    }
    return Property.findByIdAndUpdate(id, update, { new: true })
      .populate("agent", "name agentTitle")
      .lean<PropertyLean>();
  },

  async delete(id: string): Promise<boolean> {
    const res = await Property.findByIdAndDelete(id);
    return res !== null;
  },

  async listByAgent(agentId: string): Promise<PropertyLean[]> {
    return Property.find({ agent: agentId })
      .sort({ createdAt: -1 })
      .populate("agent", "name agentTitle")
      .lean<PropertyLean[]>();
  },
};
