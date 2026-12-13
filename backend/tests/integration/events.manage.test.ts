import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { signAccessToken } from "../../src/modules/auth/auth.utils";

describe("event details and administration", () => {
  let eventId: string;
  let userId: string;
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
    const event = await prisma.event.create({
      data: {
        code: "MANAGE-2030",
        name: "Management Test Event",
        venue: "Central Hall",
        category: "Music",
        startsAt: new Date("2030-07-12T18:00:00.000Z"),
        ticketPrice: 25,
        availableSeats: 30,
      },
    });

    eventId = event.id;
    userId = user.id;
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

  it("returns event details by ID", async () => {
    const response = await request(app)
      .get(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.event).toMatchObject({
      id: eventId,
      code: "MANAGE-2030",
      name: "Management Test Event",
    });
  });

  it("requires authentication to view event details", async () => {
    const response = await request(app).get(`/api/events/${eventId}`);

    expect(response.status).toBe(401);
    expect(response.body.error).toBe("Authentication required");
  });

  it("allows an administrator to update event information", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Updated Event", ticketPrice: 35 });

    expect(response.status).toBe(200);
    expect(response.body.event).toMatchObject({
      id: eventId,
      name: "Updated Event",
    });
    expect(Number(response.body.event.ticketPrice)).toBe(35);
  });

  it("rejects an update that uses another event's code", async () => {
    await prisma.event.create({
      data: {
        code: "OTHER-MANAGE-2030",
        name: "Another Event",
        venue: "West Hall",
        category: "Arts",
        startsAt: new Date("2030-07-13T18:00:00.000Z"),
        ticketPrice: 20,
        availableSeats: 10,
      },
    });

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ code: "OTHER-MANAGE-2030" });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Event code already exists");
  });

  it("returns not found when updating or deleting a nonexistent event", async () => {
    const updateResponse = await request(app)
      .put("/api/events/nonexistent-event")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Missing Event" });
    const deleteResponse = await request(app)
      .delete("/api/events/nonexistent-event")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(updateResponse.status).toBe(404);
    expect(deleteResponse.status).toBe(404);
  });

  it("rejects event updates by a regular user", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Unauthorized Update" });

    expect(response.status).toBe(403);
  });

  it("adds seats for an administrator", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 12 });

    expect(response.status).toBe(200);
    expect(response.body.event.availableSeats).toBe(42);
  });

  it("rejects non-positive or fractional seat additions", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 1.5 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation failed");
  });

  it("deletes an event when it has no bookings", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(204);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toBeNull();
  });

  it("prevents deletion when an event has booking history", async () => {
    await prisma.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: 2,
        totalPrice: 50,
      },
    });

    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Cannot delete an event with bookings");
  });
});
