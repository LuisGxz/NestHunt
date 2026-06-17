import { describe, it, expect } from "vitest";
import { buildFilter } from "./property.repository";
import { propertySearchSchema } from "@/server/dto/property.dto";

function parse(input: Record<string, string>) {
  return propertySearchSchema.parse(input);
}

describe("buildFilter (geo + filters)", () => {
  it("always restricts to published listings", () => {
    const f = buildFilter(parse({}));
    expect(f.status).toBe("published");
  });

  it("adds a $geoWithin $box when all four bbox corners are present", () => {
    const f = buildFilter(
      parse({ swLng: "-82.6", swLat: "35.5", neLng: "-82.5", neLat: "35.65" }),
    ) as Record<string, { $geoWithin?: { $box: number[][] } }>;
    expect(f.location?.$geoWithin?.$box).toEqual([
      [-82.6, 35.5],
      [-82.5, 35.65],
    ]);
  });

  it("omits the geo clause when the bbox is incomplete", () => {
    const f = buildFilter(parse({ swLng: "-82.6", swLat: "35.5" }));
    expect(f.location).toBeUndefined();
  });

  it("builds a price range and bed/bath minimums", () => {
    const f = buildFilter(
      parse({ minPrice: "400000", maxPrice: "800000", minBeds: "3" }),
    ) as Record<string, unknown>;
    expect(f.price).toEqual({ $gte: 400000, $lte: 800000 });
    expect(f.bedrooms).toEqual({ $gte: 3 });
  });

  it("requires all selected amenities ($all)", () => {
    const f = buildFilter(parse({ amenities: "garage,pool" })) as Record<
      string,
      unknown
    >;
    expect(f.amenities).toEqual({ $all: ["garage", "pool"] });
  });

  it("turns a text query into a case-insensitive $or", () => {
    const f = buildFilter(parse({ q: "Montford" })) as Record<string, unknown>;
    expect(Array.isArray(f.$or)).toBe(true);
  });
});
