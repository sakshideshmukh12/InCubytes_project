import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "./api";
import {
  cancelBooking,
  createBooking,
  listMyBookings,
} from "./bookings.api";
import { axiosResponse } from "../test/axios-response";
import type { Booking } from "../types";

vi.mock("./api", () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const booking: Booking = {
  id: "booking-1",
  userId: "user-1",
  eventId: "event-1",
  ticketCount: 2,
  totalPrice: "99",
  status: "CONFIRMED",
  bookingDate: "2030-01-01T00:00:00.000Z",
  event: {
    id: "event-1",
    code: "MUSIC-2030",
    name: "Summer Music Festival",
    venue: "Riverside Park",
    category: "Music",
    startsAt: "2030-07-12T18:00:00.000Z",
    ticketPrice: "49.50",
    availableSeats: 10,
  },
};

describe("bookings API", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();
  });

  it("creates a booking with the requested ticket count", async () => {
    vi.mocked(api.post).mockResolvedValue(axiosResponse({ booking }));

    await expect(createBooking("event-1", 2)).resolves.toEqual(booking);
    expect(api.post).toHaveBeenCalledWith("/events/event-1/book", {
      tickets: 2,
    });
  });

  it("loads only the current account's booking endpoint", async () => {
    vi.mocked(api.get).mockResolvedValue(axiosResponse({ bookings: [booking] }));

    await expect(listMyBookings()).resolves.toEqual([booking]);
    expect(api.get).toHaveBeenCalledWith("/bookings/me");
  });

  it("posts a cancellation for the requested booking", async () => {
    vi.mocked(api.post).mockResolvedValue(axiosResponse({ booking }));

    await expect(cancelBooking("booking-1")).resolves.toEqual(booking);
    expect(api.post).toHaveBeenCalledWith("/bookings/booking-1/cancel");
  });
});
