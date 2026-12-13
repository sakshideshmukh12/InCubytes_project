import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../../src/app";

describe("GET /api/health", () => {
  it("returns the API health status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      service: "event-ticket-booking-api",
    });
  });

  it("returns a JSON error for unknown API routes", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Not found" });
  });
});
