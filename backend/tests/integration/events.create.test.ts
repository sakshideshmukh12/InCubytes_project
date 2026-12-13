import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { signAccessToken } from "../../src/modules/auth/auth.utils";

const eventInput = {
  code: "MUSIC-2030",
  name: "Summer Music Festival",
  venue: "Riverside Park",
  category: "Music",
  startsAt: "2030-07-12T18:00:00.000Z",
  ticketPrice: 49.5,
  availableSeats: 100,
};

describe("POST /api/events", () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const admin = await prisma.user.create({
      data: {
        name: "Administrator",
        email: "admin@example.com",
        passwordHash: "unused-test-hash",
        role: "ADMIN",
      },
    });
    const user = await prisma.user.create({
      data: {
        name: "Regular User",
        email: "user@example.com",
        passwordHash: "unused-test-hash",
      },
    });

    adminToken = signAccessToken(
      { userId: admin.id, role: "ADMIN" },
      process.env.JWT_SECRET!,
    );
    userToken = signAccessToken(
      { userId: user.id, role: "USER" },
      process.env.JWT_SECRET!,
    );
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("allows an administrator to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventInput);

    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({
      code: eventInput.code,
      name: eventInput.name,
      venue: eventInput.venue,
      category: eventInput.category,
      availableSeats: eventInput.availableSeats,
    });
    expect(Number(response.body.event.ticketPrice)).toBe(eventInput.ticketPrice);
  });

  it.each([
    {
      timeZone: "UTC",
      startsAt: "2030-07-12T18:00:00.000Z",
      expectedUtc: "2030-07-12T18:00:00.000Z",
    },
    {
      timeZone: "Asia/Kolkata",
      startsAt: "2030-07-12T23:30:00.000+05:30",
      expectedUtc: "2030-07-12T18:00:00.000Z",
    },
  ])(
    "persists the same UTC event instant when the process zone is $timeZone",
    async ({ timeZone, startsAt, expectedUtc }) => {
      const previousTimeZone = process.env.TZ;
      process.env.TZ = timeZone;

      try {
        const response = await request(app)
          .post("/api/events")
          .set("Authorization", `Bearer ${adminToken}`)
          .send({
            ...eventInput,
            code: `TIMEZONE-${timeZone === "UTC" ? "UTC" : "KOLKATA"}`,
            startsAt,
          });

        expect(response.status).toBe(201);
        expect(response.body.event.startsAt).toBe(expectedUtc);

        const persistedEvent = await prisma.event.findUnique({
          where: { id: response.body.event.id },
        });
        expect(persistedEvent?.startsAt.toISOString()).toBe(expectedUtc);
      } finally {
        if (previousTimeZone === undefined) {
          delete process.env.TZ;
        } else {
          process.env.TZ = previousTimeZone;
        }
      }
    },
  );

  it("rejects event creation by a regular user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(eventInput);

    expect(response.status).toBe(403);
    expect(response.body.error).toBe("Administrator access required");
  });

  it("rejects event creation without authentication", async () => {
    const response = await request(app).post("/api/events").send(eventInput);

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Authentication required");
  });

  it("returns a clear conflict for a duplicate event code", async () => {
    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventInput);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventInput, name: "Another Summer Festival" });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Event code already exists");
  });

  it("rejects non-positive ticket prices and invalid seat counts", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ ...eventInput, ticketPrice: 0, availableSeats: 0 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation failed");
  });
});
