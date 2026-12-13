import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { cancelBooking, listMyBookings } from "../services/bookings.api";
import { MyBookingsPage } from "./MyBookingsPage";

vi.mock("../services/bookings.api", () => ({
  cancelBooking: vi.fn(),
  listMyBookings: vi.fn(),
}));

const bookingFixture = {
  id: "booking-1",
  userId: "user-1",
  eventId: "event-1",
  ticketCount: 2,
  totalPrice: "99",
  status: "CONFIRMED" as const,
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

describe("MyBookingsPage", () => {
  beforeEach(() => {
    vi.mocked(listMyBookings).mockResolvedValue([bookingFixture]);
    vi.mocked(cancelBooking).mockResolvedValue({
      ...bookingFixture,
      status: "CANCELLED",
    });
  });

  it("shows booking date and requires confirmation before cancelling", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    expect(screen.getByText("Booked on")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel booking" }));

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(cancelBooking).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Cancel booking" }));

    expect(await screen.findByText("Cancelled")).toBeInTheDocument();
    expect(cancelBooking).toHaveBeenCalledWith("booking-1");
  });
});
