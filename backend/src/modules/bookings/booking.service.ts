import { Prisma } from "../../generated/prisma/client.js";

import { prisma } from "../../config/prisma.js";
import { AppError } from "../../errors/app-error.js";
import type { CreateBookingInput } from "./booking.validator.js";

export async function createBooking(
  userId: string,
  eventId: string,
  input: CreateBookingInput,
) {
  return prisma.$transaction(async (transaction) => {
    const now = new Date();
    const event = await transaction.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.startsAt <= now) {
      throw new AppError(409, "Event has already started");
    }
    if (event.availableSeats < input.tickets) {
      throw new AppError(409, "Insufficient seats available");
    }

    const reservation = await transaction.event.updateMany({
      where: {
        id: eventId,
        startsAt: { gt: now },
        availableSeats: { gte: input.tickets },
      },
      data: { availableSeats: { decrement: input.tickets } },
    });

    if (reservation.count !== 1) {
      const currentEvent = await transaction.event.findUnique({
        where: { id: eventId },
      });

      if (!currentEvent) {
        throw new AppError(404, "Event not found");
      }
      if (currentEvent.startsAt <= new Date()) {
        throw new AppError(409, "Event has already started");
      }

      throw new AppError(409, "Insufficient seats available");
    }

    const booking = await transaction.booking.create({
      data: {
        userId,
        eventId,
        ticketCount: input.tickets,
        totalPrice: event.ticketPrice.mul(input.tickets),
      },
      include: { event: true },
    });

    return booking;
  });
}

export async function listUserBookings(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookingDate: "desc" },
  });
}

export async function cancelBooking(userId: string, bookingId: string) {
  return prisma.$transaction(async (transaction) => {
    const booking = await transaction.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.userId !== userId) {
      throw new AppError(403, "You cannot cancel this booking");
    }
    if (booking.status !== "CONFIRMED") {
      throw new AppError(409, "Booking is already cancelled");
    }

    const now = new Date();
    if (booking.event.startsAt <= now) {
      throw new AppError(409, "Event has already started");
    }

    const cancellation = await transaction.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: "CONFIRMED",
        event: { is: { startsAt: { gt: now } } },
      },
      data: { status: "CANCELLED" },
    });

    if (cancellation.count !== 1) {
      const currentBooking = await transaction.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!currentBooking) {
        throw new AppError(404, "Booking not found");
      }
      if (currentBooking.userId !== userId) {
        throw new AppError(403, "You cannot cancel this booking");
      }
      if (currentBooking.status !== "CONFIRMED") {
        throw new AppError(409, "Booking is already cancelled");
      }

      throw new AppError(409, "Event has already started");
    }

    await transaction.event.update({
      where: { id: booking.eventId },
      data: { availableSeats: { increment: booking.ticketCount } },
    });

    return {
      ...booking,
      status: "CANCELLED" as const,
    };
  });
}
