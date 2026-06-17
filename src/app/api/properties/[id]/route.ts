import type { NextRequest } from "next/server";
import { handle, ok } from "@/lib/api";
import { getSession, requireRole } from "@/lib/auth";
import { propertyUpdateSchema } from "@/server/dto/property.dto";
import { propertyService } from "@/server/services/property.service";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { id } = await params;
    const session = await getSession();
    const property = await propertyService.getById(id, session?.sub);
    return ok({ property });
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { id } = await params;
    const session = await requireRole("agent");
    const patch = propertyUpdateSchema.parse(await req.json());
    const property = await propertyService.update(id, patch, session.sub);
    return ok({ property });
  });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { id } = await params;
    const session = await requireRole("agent");
    await propertyService.remove(id, session.sub);
    return ok({ ok: true });
  });
}
