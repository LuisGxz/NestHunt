import { handle, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { propertyService } from "@/server/services/property.service";

export async function GET() {
  return handle(async () => {
    const session = await requireRole("agent");
    const items = await propertyService.listByAgent(session.sub);
    return ok({ items });
  });
}
