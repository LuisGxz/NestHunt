import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";

describe("password hashing (bcrypt)", () => {
  it("verifies the correct password and rejects a wrong one", async () => {
    const hash = await bcrypt.hash("Demo1234!", 10);
    expect(hash).not.toContain("Demo1234!");
    expect(await bcrypt.compare("Demo1234!", hash)).toBe(true);
    expect(await bcrypt.compare("wrong", hash)).toBe(false);
  });
});
