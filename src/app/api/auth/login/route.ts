import type { NextRequest } from "next/server";
import { handle, ok } from "@/lib/api";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { loginSchema } from "@/server/dto/auth.dto";
import { authService } from "@/server/services/auth.service";

export async function POST(req: NextRequest) {
  return handle(async () => {
    const body = loginSchema.parse(await req.json());
    const { user, token } = await authService.login(body);
    const res = ok({ user });
    res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    return res;
  });
}
