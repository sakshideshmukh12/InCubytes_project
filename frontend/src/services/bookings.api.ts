import { api } from "./api";
import type { Booking } from "../types";

export async function createBooking(
  eventId: string,
  tickets: number,
): Promise<Booking> {
  const response = await api.post<{ booking: Booking }>(
    `/events/${eventId}/book`,
    { tickets },
  );
  return response.data.booking;
}

export async function listMyBookings(): Promise<Booking[]> {
  const response = await api.get<{ bookings: Booking[] }>("/bookings/me");
  return response.data.bookings;
}

export async function cancelBooking(id: string): Promise<Booking> {
  const response = await api.post<{ booking: Booking }>(
    `/bookings/${id}/cancel`,
  );
  return response.data.booking;
}
