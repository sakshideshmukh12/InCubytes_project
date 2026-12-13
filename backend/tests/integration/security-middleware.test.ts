import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import request from "supertest";

vi.mock("../../src/modules/auth/auth.service.js", () => ({
  loginUser: vi.fn().mockResolvedValue({
    accessToken: "test-token",
    user: {
      id: "test-user",
      name: "Test User",
      email: "test@example.com",
      role: "USER",
    },
  }),
  registerUser: vi.fn(),
}));

describe("security middleware", () => {
  let app: (typeof import("../../src/app.js"))["app"];
  let originalCorsOrigins: string | undefined;

  beforeAll(async () => {
    originalCorsOrigins = process.env.CORS_ORIGINS;
    process.env.CORS_ORIGINS = "http://localhost:5173";
    ({ app } = await import("../../src/app.js"));
  });

  afterAll(() => {
    if (originalCorsOrigins === undefined) {
      delete process.env.CORS_ORIGINS;
    } else {
      process.env.CORS_ORIGINS = originalCorsOrigins;
    }
  });

  it("allows only configured browser origins", async () => {
    const allowed = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");
    const denied = await request(app)
      .get("/api/health")
      .set("Origin", "https://untrusted.example");

    expect(allowed.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
    expect(denied.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("returns a JSON 400 for malformed JSON bodies", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{"email":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Invalid JSON request body" });
  });

  it("rate-limits repeated login attempts", async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await request(app)
        .post("/api/auth/login")
        .send({ email: "test@example.com", password: "example-password" });
    }

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "test@example.com", password: "example-password" });

    expect(response.status).toBe(429);
    expect(response.body.error).toMatch(/too many login attempts/i);
  });

  it("allows no browser origins in production unless configured", async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalOrigins = process.env.CORS_ORIGINS;
    delete process.env.CORS_ORIGINS;
    process.env.NODE_ENV = "production";
    vi.resetModules();

    try {
      const { app: productionApp } = await import("../../src/app.js");
      const response = await request(productionApp)
        .get("/api/health")
        .set("Origin", "http://localhost:5173");

      expect(response.headers["access-control-allow-origin"]).toBeUndefined();
    } finally {
      if (originalNodeEnv === undefined) {
        delete process.env.NODE_ENV;
      } else {
        process.env.NODE_ENV = originalNodeEnv;
      }

      if (originalOrigins === undefined) {
        delete process.env.CORS_ORIGINS;
      } else {
        process.env.CORS_ORIGINS = originalOrigins;
      }

      vi.resetModules();
    }
  });
});
