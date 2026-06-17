import type { NextRequest } from "next/server";
import { z } from "zod";
import { handle, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { favoriteService } from "@/server/services/favorite.service";

const addSchema = z.object({ propertyId: z.string().min(1) });

export async function GET() {
  return handle(async () => {
    const session = await requireRole("user", "agent");
    const items = await favoriteService.list(session.sub);
    return ok({ items });
  });
}

export async function POST(req: NextRequest) {
  return handle(async () => {
    const session = await requireRole("user", "agent");
    const { propertyId } = addSchema.parse(await req.json());
    await favoriteService.add(session.sub, propertyId);
    return ok({ ok: true }, { status: 201 });
  });
}
