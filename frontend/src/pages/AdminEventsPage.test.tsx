import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { addEventSeats, deleteEvent, listEvents } from "../services/events.api";
import { AdminEventsPage } from "./AdminEventsPage";

vi.mock("../services/events.api", () => ({
  addEventSeats: vi.fn(),
  deleteEvent: vi.fn(),
  listEvents: vi.fn(),
}));

describe("AdminEventsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listEvents).mockResolvedValue([
      {
        id: "event-1",
        code: "MUSIC-2030",
        name: "Summer Music Festival",
        venue: "Riverside Park",
        category: "Music",
        startsAt: "2030-07-12T18:00:00.000Z",
        ticketPrice: "49.50",
        availableSeats: 120,
      },
    ]);
    vi.mocked(deleteEvent).mockResolvedValue();
    vi.mocked(addEventSeats).mockResolvedValue({
      id: "event-1",
      code: "MUSIC-2030",
      name: "Summer Music Festival",
      venue: "Riverside Park",
      category: "Music",
      startsAt: "2030-07-12T18:00:00.000Z",
      ticketPrice: "49.50",
      availableSeats: 130,
    });
  });

  it("requires confirmation before deleting an event", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AdminEventsPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    await user.click(screen.getAllByRole("button", { name: "Delete" })[0]!);

    expect(
      screen.getByText("Delete “Summer Music Festival”? This can’t be undone."),
    ).toBeInTheDocument();
    expect(deleteEvent).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Confirm delete" }));

    await waitFor(() => {
      expect(deleteEvent).toHaveBeenCalledWith("event-1");
    });
    expect(
      screen.queryByRole("heading", { name: "Summer Music Festival" }),
    ).not.toBeInTheDocument();
  });

  it("adds seats through the inventory dialog", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AdminEventsPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    await user.click(screen.getAllByRole("button", { name: "Add seats" })[0]!);

    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Number of seats"), "10");
    await user.click(within(dialog).getByRole("button", { name: "Add seats" }));

    await waitFor(() => {
      expect(addEventSeats).toHaveBeenCalledWith("event-1", 10);
    });
    expect(await screen.findByText("Seats added successfully")).toBeInTheDocument();
  });
});
