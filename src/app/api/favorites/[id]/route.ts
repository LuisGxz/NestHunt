import type { NextRequest } from "next/server";
import { handle, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { favoriteService } from "@/server/services/favorite.service";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  return handle(async () => {
    const { id } = await params;
    const session = await requireRole("user", "agent");
    await favoriteService.remove(session.sub, id);
    return ok({ ok: true });
  });
}
