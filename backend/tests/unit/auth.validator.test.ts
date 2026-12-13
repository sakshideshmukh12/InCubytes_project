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

  it("accepts a password at the minimum length", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "StrongPass12",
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

  it("rejects a password shorter than 12 characters", () => {
    const result = registerSchema.safeParse({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "short",
    });

    expect(result.success).toBe(false);
  });

  it.each(["password", "Password1234", "StrongPass1"])(
    "rejects weak password %s",
    (password) => {
      const result = registerSchema.safeParse({
        name: "Alex Morgan",
        email: "alex@example.com",
        password,
      });

      expect(result.success).toBe(false);
    },
  );
});
