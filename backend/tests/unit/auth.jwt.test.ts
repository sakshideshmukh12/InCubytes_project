import { describe, expect, it } from "vitest";

import { signAccessToken, verifyAccessToken } from "../../src/modules/auth/auth.utils";

describe("JWT auth helpers", () => {
  it("signs and verifies an access token", () => {
    const token = signAccessToken(
      { userId: "user-123", role: "USER" },
      "test-secret",
    );

    expect(verifyAccessToken(token, "test-secret")).toEqual({
      userId: "user-123",
      role: "USER",
    });
  });

  it("rejects a token signed with a different secret", () => {
    const token = signAccessToken(
      { userId: "user-123", role: "USER" },
      "first-secret",
    );

    expect(() => verifyAccessToken(token, "second-secret")).toThrow();
  });
});
