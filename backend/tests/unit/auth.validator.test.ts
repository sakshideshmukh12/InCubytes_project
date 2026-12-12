import { describe, expect, it } from "vitest";

import { registerSchema } from "../../src/modules/auth/auth.validator";

describe("registerSchema", () => {
  it("accepts valid registration data", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "StrongPass123",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "not-an-email",
      password: "StrongPass123",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a password shorter than 8 characters", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });
});
