import { cookies } from "next/headers";
import { verifySession, type SessionPayload } from "./jwt";
import type { Role } from "./types";

export const SESSION_COOKIE = "nh_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/** Reads and verifies the session from the request cookie. */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}

/** Throws `AuthError` if there is no valid session. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new AuthError(401, "You must be signed in.");
  return session;
}

/** Throws `AuthError` unless the session has one of the allowed roles. */
export async function requireRole(...roles: Role[]): Promise<SessionPayload> {
  const session = await requireSession();
  if (!roles.includes(session.role)) {
    throw new AuthError(403, "You don't have access to this action.");
  }
  return session;
}

export class AuthError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE,
};
