import type { NextRequest } from "next/server";
import { handle, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import {
  propertySearchSchema,
  propertyInputSchema,
} from "@/server/dto/property.dto";
import { propertyService } from "@/server/services/property.service";

export async function GET(req: NextRequest) {
  return handle(async () => {
    const params = propertySearchSchema.parse(
      Object.fromEntries(new URL(req.url).searchParams),
    );
    const result = await propertyService.search(params);
    return ok(result);
  });
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    const session = await requireRole("agent");
    const input = propertyInputSchema.parse(await req.json());
    const property = await propertyService.create(input, session.sub);
    return ok({ property }, { status: 201 });
  });
}
