import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { propertyService } from "@/server/services/property.service";
import { PropertyDetail } from "@/components/detail/property-detail";
import type { PropertyDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

async function load(id: string): Promise<PropertyDTO | null> {
  try {
    const session = await getSession();
    return await propertyService.getById(id, session?.sub);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const property = await load(id);
  if (!property) return { title: "Listing not found — NestHunt" };
  return {
    title: `${property.address.line1}, ${property.address.city} — NestHunt`,
    description: property.description.slice(0, 150),
  };
}

export default async function PropertyPage({ params }: Params) {
  const { id } = await params;
  const property = await load(id);
  if (!property) notFound();
  return <PropertyDetail property={property} />;
}
