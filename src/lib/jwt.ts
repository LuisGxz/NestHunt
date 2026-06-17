import { SignJWT, jwtVerify } from "jose";
import { env } from "./env";
import type { Role } from "./types";

export interface SessionPayload {
  sub: string; // user id
  role: Role;
  name: string;
}

const ALG = "HS256";
const EXPIRES = "7d";

function key(): Uint8Array {
  return new TextEncoder().encode(env().JWT_SECRET);
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role, name: payload.name })
    .setProtectedHeader({ alg: ALG })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(EXPIRES)
    .sign(key());
}

export async function verifySession(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: [ALG] });
    if (
      typeof payload.sub !== "string" ||
      (payload.role !== "user" && payload.role !== "agent") ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return { sub: payload.sub, role: payload.role, name: payload.name };
  } catch {
    return null;
  }
}
