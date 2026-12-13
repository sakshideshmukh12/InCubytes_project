import { describe, expect, it } from "vitest";

import { hashPassword, verifyPassword } from "../../src/modules/auth/auth.utils";

describe("password helpers", () => {
  it("hashes a password and verifies the correct password", async () => {
    const hash = await hashPassword("StrongPass123");

    expect(hash).not.toBe("StrongPass123");
    await expect(verifyPassword("StrongPass123", hash)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("StrongPass123");

    await expect(verifyPassword("WrongPass123", hash)).resolves.toBe(false);
  });
});
