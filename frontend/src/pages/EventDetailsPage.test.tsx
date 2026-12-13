import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AuthProvider } from "../contexts/AuthContext";
import { createBooking } from "../services/bookings.api";
import { getEvent } from "../services/events.api";
import { EventDetailsPage } from "./EventDetailsPage";

vi.mock("../services/events.api", () => ({
  getEvent: vi.fn(),
}));
vi.mock("../services/bookings.api", () => ({
  createBooking: vi.fn(),
}));

const eventFixture = {
  id: "event-1",
  code: "MUSIC-2030",
  name: "Summer Music Festival",
  venue: "Riverside Park",
  category: "Music",
  startsAt: "2030-07-12T18:00:00.000Z",
  ticketPrice: "49.50",
  availableSeats: 10,
};

function renderDetails() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/events/event-1"]}>
        <Routes>
          <Route path="/events/:id" element={<EventDetailsPage />} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("EventDetailsPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("event-ticket-token", "test-token");
    window.localStorage.setItem(
      "event-ticket-user",
      JSON.stringify({
        id: "user-1",
        name: "Alex Morgan",
        email: "alex@example.com",
        role: "USER",
        createdAt: "2030-01-01T00:00:00.000Z",
      }),
    );
    vi.mocked(getEvent).mockResolvedValue(eventFixture);
    vi.mocked(createBooking).mockResolvedValue({
      id: "booking-1",
      userId: "user-1",
      eventId: "event-1",
      ticketCount: 2,
      totalPrice: "99",
      status: "CONFIRMED",
      bookingDate: "2030-01-01T00:00:00.000Z",
      event: eventFixture,
    });
  });

  it("books the selected ticket quantity and shows confirmation", async () => {
    renderDetails();

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    fireEvent.change(screen.getByLabelText("Tickets"), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Book tickets" }));

    await screen.findByRole("heading", { name: "You’re going!" });
    expect(createBooking).toHaveBeenCalledWith("event-1", 2);
  });

  it("disables booking for sold-out events", async () => {
    vi.mocked(getEvent).mockResolvedValue({
      ...eventFixture,
      availableSeats: 0,
    });
    renderDetails();

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
    });
  });

  it("disables booking when the ticket quantity is fractional", async () => {
    renderDetails();

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    fireEvent.change(screen.getByLabelText("Tickets"), {
      target: { value: "1.5" },
    });

    expect(screen.getByRole("button", { name: "Book tickets" })).toBeDisabled();
  });
});
