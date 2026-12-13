import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";

describe("POST /api/auth/register", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates a user with a hashed password and returns no password fields", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "StrongPass123",
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: "Alex Morgan",
      email: "alex@example.com",
      role: "USER",
    });
    expect(response.body.user).not.toHaveProperty("password");
    expect(response.body.user).not.toHaveProperty("passwordHash");

    const storedUser = await prisma.user.findUnique({
      where: { email: "alex@example.com" },
    });

    expect(storedUser).not.toBeNull();
    expect(storedUser?.passwordHash).not.toBe("StrongPass123");
  });

  it("returns a conflict when the email is already registered", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "StrongPass123",
    });

    const response = await request(app).post("/api/auth/register").send({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "StrongPass123",
    });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Email is already registered");
  });

  it("rejects a common weak password", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Weak Password User",
      email: "weak-password@example.com",
      password: "password",
    });

    expect(response.status).toBe(400);
    await expect(
      prisma.user.findUnique({ where: { email: "weak-password@example.com" } }),
    ).resolves.toBeNull();
  });

  it("rejects invalid registration fields without creating a user", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "",
      email: "not-an-email",
      password: "short",
    });

    expect(response.status).toBe(400);
    await expect(prisma.user.count()).resolves.toBe(0);
  });
});
