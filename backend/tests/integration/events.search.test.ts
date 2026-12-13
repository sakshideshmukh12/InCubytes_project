import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { signAccessToken } from "../../src/modules/auth/auth.utils";

async function createEvent(
  code: string,
  name: string,
  startsAt: Date,
  options: { venue?: string; category?: string; ticketPrice?: number } = {},
) {
  return prisma.event.create({
    data: {
      code,
      name,
      venue: options.venue ?? "Central Hall",
      category: options.category ?? "Music",
      startsAt,
      ticketPrice: options.ticketPrice ?? 50,
      availableSeats: 40,
    },
  });
}

describe("event listing and search", () => {
  let userToken: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const user = await prisma.user.create({
      data: {
        name: "Regular User",
        email: "user@example.com",
        passwordHash: "unused-test-hash",
      },
    });
    userToken = signAccessToken(
      { userId: user.id, role: "USER" },
      process.env.JWT_SECRET!,
    );
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("lists only events that have not started", async () => {
    const upcoming = await createEvent(
      "UPCOMING-1",
      "Upcoming Concert",
      new Date(Date.now() + 86_400_000),
    );
    await createEvent(
      "PAST-1",
      "Past Concert",
      new Date(Date.now() - 86_400_000),
    );

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { id: string }) => event.id)).toEqual([
      upcoming.id,
    ]);
  });

  it("requires authentication for event listing and search", async () => {
    const listResponse = await request(app).get("/api/events");
    const searchResponse = await request(app).get("/api/events/search");

    expect(listResponse.status).toBe(401);
    expect(searchResponse.status).toBe(401);
  });

  it("filters by event name, venue, category, date range, and price range", async () => {
    const matching = await createEvent(
      "SEARCH-1",
      "Indie Music Night",
      new Date("2030-07-12T18:00:00.000Z"),
      { venue: "Riverside Park", category: "Music", ticketPrice: 40 },
    );
    await createEvent(
      "SEARCH-2",
      "Indie Comedy Night",
      new Date("2030-07-12T18:00:00.000Z"),
      { venue: "Riverside Park", category: "Comedy", ticketPrice: 40 },
    );

    const response = await request(app)
      .get("/api/events/search")
      .set("Authorization", `Bearer ${userToken}`)
      .query({
        name: "indie",
        venue: "riverside",
        category: "music",
        from: "2030-07-01T00:00:00.000Z",
        to: "2030-07-31T23:59:59.000Z",
        minPrice: "30",
        maxPrice: "50",
      });

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { id: string }) => event.id)).toEqual([
      matching.id,
    ]);
  });

  it("includes inclusive local-day boundaries and excludes adjacent instants", async () => {
    const justBefore = await createEvent(
      "LOCAL-DAY-BEFORE",
      "Just Before Local Day",
      new Date("2030-07-11T18:29:59.999Z"),
    );
    const atStart = await createEvent(
      "LOCAL-DAY-START",
      "Local Day Start",
      new Date("2030-07-11T18:30:00.000Z"),
    );
    const nearMidnight = await createEvent(
      "LOCAL-DAY-MIDNIGHT",
      "Local Morning Event",
      new Date("2030-07-12T00:00:00.000Z"),
    );
    const atEnd = await createEvent(
      "LOCAL-DAY-END",
      "Local Day End",
      new Date("2030-07-12T18:29:59.999Z"),
    );
    const justAfter = await createEvent(
      "LOCAL-DAY-AFTER",
      "Just After Local Day",
      new Date("2030-07-12T18:30:00.000Z"),
    );

    const response = await request(app)
      .get("/api/events/search")
      .set("Authorization", `Bearer ${userToken}`)
      .query({
        from: "2030-07-11T18:30:00.000Z",
        to: "2030-07-12T18:29:59.999Z",
      });

    expect(response.status).toBe(200);
    expect(response.body.events.map((event: { id: string }) => event.id)).toEqual([
      atStart.id,
      nearMidnight.id,
      atEnd.id,
    ]);
    expect(response.body.events.map((event: { id: string }) => event.id)).not.toContain(
      justBefore.id,
    );
    expect(response.body.events.map((event: { id: string }) => event.id)).not.toContain(
      justAfter.id,
    );
  });

  it("returns a validation error for an invalid search date", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .set("Authorization", `Bearer ${userToken}`)
      .query({ from: "not-a-date" });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation failed");
  });
});
