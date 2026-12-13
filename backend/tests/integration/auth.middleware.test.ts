import express from "express";
import jwt from "jsonwebtoken";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { prisma } from "../../src/config/prisma";
import { authenticate, authorizeAdmin } from "../../src/middleware/authenticate";
import { signAccessToken } from "../../src/modules/auth/auth.utils";

const protectedApp = express();

protectedApp.get("/protected", authenticate, (req, res) => {
  res.json({ userId: req.user?.id, role: req.user?.role });
});
protectedApp.get("/admin", authenticate, authorizeAdmin, (_req, res) => {
  res.json({ access: "granted" });
});

describe("authentication and administrator authorization middleware", () => {
  let userId: string;
  let adminId: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();

    const user = await prisma.user.create({
      data: {
        name: "Regular User",
        email: "user@example.com",
        passwordHash: "unused-test-hash",
      },
    });
    const admin = await prisma.user.create({
      data: {
        name: "Administrator",
        email: "admin@example.com",
        passwordHash: "unused-test-hash",
        role: "ADMIN",
      },
    });

    userId = user.id;
    adminId = admin.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("rejects a request without a bearer token", async () => {
    const response = await request(protectedApp).get("/protected");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Authentication required");
  });

  it("rejects an invalid bearer token", async () => {
    const response = await request(protectedApp)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Invalid or expired token");
  });

  it("rejects an expired bearer token", async () => {
    const token = jwt.sign(
      { userId, role: "USER" },
      process.env.JWT_SECRET!,
      { expiresIn: "1ms" },
    );
    await new Promise((resolve) => setTimeout(resolve, 10));

    const response = await request(protectedApp)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Invalid or expired token");
  });

  it("loads the current user for a valid token", async () => {
    const token = signAccessToken(
      { userId, role: "USER" },
      process.env.JWT_SECRET!,
    );

    const response = await request(protectedApp)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId, role: "USER" });
  });

  it("rejects a regular user from administrator routes", async () => {
    const token = signAccessToken(
      { userId, role: "USER" },
      process.env.JWT_SECRET!,
    );

    const response = await request(protectedApp)
      .get("/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.error).toBe("Administrator access required");
  });

  it("allows an administrator to access administrator routes", async () => {
    const token = signAccessToken(
      { userId: adminId, role: "ADMIN" },
      process.env.JWT_SECRET!,
    );

    const response = await request(protectedApp)
      .get("/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ access: "granted" });
  });
});
