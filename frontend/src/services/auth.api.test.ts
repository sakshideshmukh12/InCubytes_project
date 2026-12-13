import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "./api";
import { loginAccount, registerAccount } from "./auth.api";
import { axiosResponse } from "../test/axios-response";

vi.mock("./api", () => ({
  api: {
    post: vi.fn(),
  },
}));

const user = {
  id: "user-1",
  name: "Alex Morgan",
  email: "alex@example.com",
  role: "USER" as const,
  createdAt: "2030-01-01T00:00:00.000Z",
};

describe("auth API", () => {
  beforeEach(() => {
    vi.mocked(api.post).mockReset();
  });

  it("posts registration data and returns the created user", async () => {
    vi.mocked(api.post).mockResolvedValue(axiosResponse({ user }));
    const payload = {
      name: user.name,
      email: user.email,
      password: "StrongPassword123",
    };

    await expect(registerAccount(payload)).resolves.toEqual(user);
    expect(api.post).toHaveBeenCalledWith("/auth/register", payload);
  });

  it("posts login data and returns the token with the user", async () => {
    const result = { accessToken: "access-token", user };
    vi.mocked(api.post).mockResolvedValue(axiosResponse(result));
    const payload = { email: user.email, password: "StrongPassword123" };

    await expect(loginAccount(payload)).resolves.toEqual(result);
    expect(api.post).toHaveBeenCalledWith("/auth/login", payload);
  });
});
