import { describe, it, expect } from "vitest";
import { signSession, verifySession } from "./jwt";

describe("session JWT", () => {
  it("round-trips a valid session", async () => {
    const token = await signSession({
      sub: "abc123",
      role: "agent",
      name: "Julia Vance",
    });
    const payload = await verifySession(token);
    expect(payload).toEqual({ sub: "abc123", role: "agent", name: "Julia Vance" });
  });

  it("rejects a tampered token", async () => {
    const token = await signSession({ sub: "x", role: "user", name: "Demo" });
    const tampered = token.slice(0, -3) + "abc";
    expect(await verifySession(tampered)).toBeNull();
  });

  it("rejects garbage", async () => {
    expect(await verifySession("not-a-jwt")).toBeNull();
    expect(await verifySession("")).toBeNull();
  });
});
