export type UserRole = "USER" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
};

export type Event = {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  ticketPrice: number | string;
  availableSeats: number;
};

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export type Booking = {
  id: string;
  userId: string;
  eventId: string;
  ticketCount: number;
  totalPrice: number | string;
  status: BookingStatus;
  bookingDate: string;
  event: Event;
};
