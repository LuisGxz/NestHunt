import { handle, ok } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { favoriteService } from "@/server/services/favorite.service";

export async function GET() {
  return handle(async () => {
    const session = await getSession();
    if (!session) return ok({ ids: [] });
    const ids = await favoriteService.ids(session.sub);
    return ok({ ids });
  });
}
