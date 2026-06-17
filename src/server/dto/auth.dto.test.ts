import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "./auth.dto";

describe("auth DTO validation", () => {
  it("accepts a valid registration", () => {
    const r = registerSchema.safeParse({
      name: "Ada",
      email: "ada@example.com",
      password: "supersecret",
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.role).toBe("user"); // default
  });

  it("flags short passwords and bad emails with messages", () => {
    const r = registerSchema.safeParse({
      name: "Ada",
      email: "nope",
      password: "123",
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      const fields = r.error.issues.map((i) => i.path[0]);
      expect(fields).toContain("email");
      expect(fields).toContain("password");
    }
  });

  it("requires a password on login", () => {
    const r = loginSchema.safeParse({ email: "a@b.com", password: "" });
    expect(r.success).toBe(false);
  });
});
