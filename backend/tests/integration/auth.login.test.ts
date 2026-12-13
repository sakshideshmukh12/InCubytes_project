import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { hashPassword } from "../../src/modules/auth/auth.utils";
import { verifyAccessToken } from "../../src/modules/auth/auth.utils";

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();
    await prisma.user.create({
      data: {
        name: "Alex Morgan",
        email: "alex@example.com",
        passwordHash: await hashPassword("StrongPass123"),
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("returns an access token and public user details for valid credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "alex@example.com",
      password: "StrongPass123",
    });

    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({
      email: "alex@example.com",
      role: "USER",
    });
    expect(response.body.user).not.toHaveProperty("passwordHash");
    expect(
      verifyAccessToken(response.body.accessToken, process.env.JWT_SECRET!),
    ).toMatchObject({
      userId: response.body.user.id,
      role: "USER",
    });
  });

  it("uses the same unauthorized response for an incorrect password", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "alex@example.com",
      password: "WrongPass123",
    });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Invalid email or password");
  });

  it("uses the same unauthorized response for an unknown email", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "unknown@example.com",
      password: "StrongPass123",
    });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Invalid email or password");
  });

  it("rejects missing credentials with a validation response", async () => {
    const response = await request(app).post("/api/auth/login").send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation failed");
  });
});
