import type { NextRequest } from "next/server";
import { handle, ok } from "@/lib/api";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { registerSchema } from "@/server/dto/auth.dto";
import { authService } from "@/server/services/auth.service";

export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = registerSchema.parse(await req.json());
    const { user, token } = await authService.register(body);
    const res = ok({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    return res;
  });
}
