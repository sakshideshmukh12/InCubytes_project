import { describe, expect, it } from "vitest";

import { loginSchema } from "../../src/modules/auth/auth.validator";

describe("loginSchema", () => {
  it("accepts a valid email and password", () => {
    const result = loginSchema.safeParse({
      email: "alex@example.com",
      password: "StrongPass123",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = loginSchema.safeParse({
      email: "alex",
      password: "StrongPass123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({
      email: "alex@example.com",
      password: "",
    });

    expect(result.success).toBe(false);
  });
});
