import type { PropertyDTO, PublicUser, Amenity } from "@/lib/types";

/** Narrow shape we rely on after .lean(); avoids leaking Mongoose internals. */
type LeanAgent = { _id: unknown; name?: string; agentTitle?: string };
type LeanProperty = {
  _id: unknown;
  title: string;
  description: string;
  price: number;
  listingType: PropertyDTO["listingType"];
  propertyType: PropertyDTO["propertyType"];
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lotAcres?: number | null;
  yearBuilt?: number | null;
  renovatedYear?: number | null;
  address: PropertyDTO["address"];
  location: { type: "Point"; coordinates: number[] };
  amenities?: string[];
  photos?: { gradient: string; label: string }[];
  status: PropertyDTO["status"];
  agent: unknown;
  createdAt: Date;
  updatedAt: Date;
};

function id(value: unknown): string {
  return String(value);
}

export function toPropertyDTO(doc: LeanProperty): PropertyDTO {
  const agent = doc.agent as LeanAgent | string;
  const agentObj: PropertyDTO["agent"] =
    agent && typeof agent === "object" && "name" in agent
      ? {
          id: id((agent as LeanAgent)._id),
          name: (agent as LeanAgent).name ?? "Agent",
          agentTitle: (agent as LeanAgent).agentTitle,
        }
      : { id: id(agent), name: "Agent" };

  return {
    id: id(doc._id),
    title: doc.title,
    description: doc.description,
    price: doc.price,
    listingType: doc.listingType,
    propertyType: doc.propertyType,
    bedrooms: doc.bedrooms,
    bathrooms: doc.bathrooms,
    sqft: doc.sqft,
    lotAcres: doc.lotAcres ?? undefined,
    yearBuilt: doc.yearBuilt ?? undefined,
    renovatedYear: doc.renovatedYear ?? undefined,
    address: doc.address,
    location: {
      type: "Point",
      coordinates: [doc.location.coordinates[0], doc.location.coordinates[1]],
    },
    amenities: (doc.amenities ?? []) as Amenity[],
    photos: doc.photos ?? [],
    status: doc.status,
    agent: agentObj,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toPublicUser(doc: {
  _id: unknown;
  name: string;
  email: string;
  role: PublicUser["role"];
  agentTitle?: string | null;
}): PublicUser {
  return {
    id: id(doc._id),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    agentTitle: doc.agentTitle ?? undefined,
  };
}
