import { handle, ok } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { toPublicUser } from "@/server/mappers";
import { User } from "@/server/models/user.model";

export async function GET() {
  return handle(async () => {
    const session = await getSession();
    if (!session) return ok({ user: null });

    await connectToDatabase();
    const doc = await User.findById(session.sub).lean();
    if (!doc) return ok({ user: null });

    return ok({ user: toPublicUser({ ...doc, _id: session.sub }) });
  });
}
