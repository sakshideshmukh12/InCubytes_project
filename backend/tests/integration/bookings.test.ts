import { afterAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";

import { app } from "../../src/app";
import { prisma } from "../../src/config/prisma";
import { signAccessToken } from "../../src/modules/auth/auth.utils";

describe("booking API", () => {
  let userId: string;
  let otherUserId: string;
  let adminId: string;
  let eventId: string;
  let pastEventId: string;
  let userToken: string;
  let otherUserToken: string;
  let adminToken: string;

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
    const otherUser = await prisma.user.create({
      data: {
        name: "Other User",
        email: "other@example.com",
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
    const event = await prisma.event.create({
      data: {
        code: "BOOKING-EVENT",
        name: "Booking Test Event",
        venue: "Central Hall",
        category: "Music",
        startsAt: new Date(Date.now() + 86_400_000),
        ticketPrice: 25,
        availableSeats: 10,
      },
    });
    const pastEvent = await prisma.event.create({
      data: {
        code: "PAST-BOOKING-EVENT",
        name: "Past Booking Event",
        venue: "Central Hall",
        category: "Music",
        startsAt: new Date(Date.now() - 86_400_000),
        ticketPrice: 25,
        availableSeats: 10,
      },
    });

    userId = user.id;
    otherUserId = otherUser.id;
    adminId = admin.id;
    eventId = event.id;
    pastEventId = pastEvent.id;
    userToken = signAccessToken(
      { userId: user.id, role: "USER" },
      process.env.JWT_SECRET!,
    );
    otherUserToken = signAccessToken(
      { userId: otherUser.id, role: "USER" },
      process.env.JWT_SECRET!,
    );
    adminToken = signAccessToken(
      { userId: admin.id, role: "ADMIN" },
      process.env.JWT_SECRET!,
    );
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("creates a booking with a price snapshot and decrements available seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({
      userId,
      eventId,
      ticketCount: 2,
      status: "CONFIRMED",
    });
    expect(Number(response.body.booking.totalPrice)).toBe(50);
    await prisma.event.update({
      where: { id: eventId },
      data: { ticketPrice: 40 },
    });
    const storedBooking = await prisma.booking.findUnique({
      where: { id: response.body.booking.id },
    });
    expect(Number(storedBooking?.totalPrice)).toBe(50);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 8 });
  });

  it.each([
    ["boolean", true],
    ["string", "1"],
    ["null", null],
    ["decimal", 1.5],
    ["zero", 0],
    ["negative", -1],
  ])("rejects %s ticket values without creating a booking or changing seats", async (_label, tickets) => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets });

    const [bookingCount, event] = await Promise.all([
      prisma.booking.count({ where: { eventId } }),
      prisma.event.findUnique({ where: { id: eventId } }),
    ]);

    expect({
      status: response.status,
      bookingCount,
      availableSeats: event?.availableSeats,
    }).toEqual({ status: 400, bookingCount: 0, availableSeats: 10 });
  });

  it("rejects requests exceeding available seats without changing seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 11 });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Insufficient seats available");
    await expect(
      prisma.booking.count({ where: { eventId } }),
    ).resolves.toBe(0);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 10 });
  });

  it("rejects booking an event that has already started", async () => {
    const response = await request(app)
      .post(`/api/events/${pastEventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Event has already started");
  });

  it("allows an administrator to book tickets as a normal user", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({
      userId: adminId,
      eventId,
      ticketCount: 1,
      status: "CONFIRMED",
    });
  });

  it("lists each authenticated account's own bookings for users and admins", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });
    const adminBooking = await prisma.booking.create({
      data: {
        userId: adminId,
        eventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });
    await prisma.booking.create({
      data: {
        userId: otherUserId,
        eventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].id).toBe(booking.id);

    const adminResponse = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(adminResponse.status).toBe(200);
    expect(adminResponse.body.bookings).toHaveLength(1);
    expect(adminResponse.body.bookings[0].id).toBe(adminBooking.id);
  });

  it("prevents a different user from cancelling a booking", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${otherUserToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error).toBe("You cannot cancel this booking");
  });

  it("does not allow an administrator to cancel another user's booking", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(403);
    expect(response.body.error).toBe("You cannot cancel this booking");
  });

  it("allows an administrator to cancel their own eligible booking", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId: adminId,
        eventId,
        ticketCount: 2,
        totalPrice: 50,
      },
    });
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 8 },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe("CANCELLED");
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 10 });
  });

  it("cancels a booking and restores its seats", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: 2,
        totalPrice: 50,
      },
    });
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 8 },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe("CANCELLED");
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 10 });
  });

  it("rejects cancelling the same booking twice", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 9 },
    });

    const firstResponse = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);
    expect(firstResponse.status).toBe(200);
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Booking is already cancelled");
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 10 });
  });

  it("rejects unauthenticated cancellation without restoring seats", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 9 },
    });

    const response = await request(app).post(
      `/api/bookings/${booking.id}/cancel`,
    );

    expect(response.status).toBe(401);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 9 });
    await expect(
      prisma.booking.findUnique({ where: { id: booking.id } }),
    ).resolves.toMatchObject({ status: "CONFIRMED" });
  });

  it("returns 404 for a nonexistent cancellation without restoring seats", async () => {
    const response = await request(app)
      .post("/api/bookings/nonexistent-booking/cancel")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(404);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 10 });
  });

  it("rejects cancellation after the event starts", async () => {
    const booking = await prisma.booking.create({
      data: {
        userId,
        eventId: pastEventId,
        ticketCount: 1,
        totalPrice: 25,
      },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe("Event has already started");
  });

  it("does not oversell when users book concurrently", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 5 },
    });

    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 4 }),
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ tickets: 4 }),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([
      201, 409,
    ]);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 1 });
    expect(
      await prisma.booking.aggregate({
        where: { eventId, status: "CONFIRMED" },
        _sum: { ticketCount: true },
      }),
    ).toMatchObject({ _sum: { ticketCount: 4 } });
  });

  it("allows only one concurrent two-ticket booking when two seats remain", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 2 },
    });

    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 }),
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ tickets: 2 }),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([
      201, 409,
    ]);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 0 });
    await expect(
      prisma.booking.count({ where: { eventId, status: "CONFIRMED" } }),
    ).resolves.toBe(1);
  });

  it("allows only one concurrent booking for the final seat", async () => {
    await prisma.event.update({
      where: { id: eventId },
      data: { availableSeats: 1 },
    });

    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 1 }),
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${otherUserToken}`)
        .send({ tickets: 1 }),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([
      201, 409,
    ]);
    await expect(
      prisma.event.findUnique({ where: { id: eventId } }),
    ).resolves.toMatchObject({ availableSeats: 0 });
    await expect(
      prisma.booking.count({ where: { eventId, status: "CONFIRMED" } }),
    ).resolves.toBe(1);
  });

  it("enforces non-negative seat counts at the database level", async () => {
    await expect(
      prisma.event.update({
        where: { id: eventId },
        data: { availableSeats: -1 },
      }),
    ).rejects.toThrow();
  });
});
