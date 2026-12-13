import type { Request, RequestHandler, Response } from "express";

import {
  cancelBooking,
  createBooking,
  listUserBookings,
} from "./booking.service.js";
import { createBookingSchema } from "./booking.validator.js";

function getId(request: Request, response: Response): string | undefined {
  const id = request.params.id;
  if (typeof id !== "string") {
    response.status(400).json({ error: "Invalid ID" });
    return undefined;
  }
  return id;
}

export const book: RequestHandler = async (request, response) => {
  const result = createBookingSchema.safeParse(request.body);

  if (!result.success) {
    response.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }

  const eventId = getId(request, response);
  if (!eventId || !request.user) {
    return;
  }

  const booking = await createBooking(request.user.id, eventId, result.data);
  response.status(201).json({ booking });
};

export const mine: RequestHandler = async (request, response) => {
  if (!request.user) {
    response.status(401).json({ error: "Authentication required" });
    return;
  }

  const bookings = await listUserBookings(request.user.id);
  response.status(200).json({ bookings });
};

export const cancel: RequestHandler = async (request, response) => {
  const bookingId = getId(request, response);
  if (!bookingId || !request.user) {
    return;
  }

  const booking = await cancelBooking(request.user.id, bookingId);
  response.status(200).json({ booking });
};
