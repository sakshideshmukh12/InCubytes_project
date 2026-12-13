import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { listEvents, searchEvents } from "../services/events.api";
import { EventsPage } from "./EventsPage";

declare const process: {
  env: Record<string, string | undefined>;
};

const originalTimeZone = process.env.TZ;

vi.mock("../services/events.api", () => ({
  listEvents: vi.fn(),
  searchEvents: vi.fn(),
}));

describe("EventsPage", () => {
  beforeEach(() => {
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
      {
        id: "event-2",
        code: "POETRY-2030",
        name: "Budget Poetry Reading",
        venue: "Town Hall",
        category: "Arts",
        startsAt: "2030-07-14T18:00:00.000Z",
        ticketPrice: "20.00",
        availableSeats: 1,
      },
    ]);
    vi.mocked(searchEvents).mockResolvedValue([]);
  });

  afterEach(() => {
    if (originalTimeZone === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTimeZone;
    }
    vi.clearAllMocks();
  });

  it("renders upcoming events from the API", async () => {
    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("heading", { name: "Summer Music Festival" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Riverside Park")).toBeInTheDocument();
  });

  it("submits a name filter and presents the empty search state", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    await user.type(screen.getByRole("textbox", { name: "Event name" }), "jazz");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByText("Nothing on the calendar yet")).toBeInTheDocument();
    expect(searchEvents).toHaveBeenCalledWith(
      expect.objectContaining({ name: "jazz" }),
    );
  });

  it("sorts events by ticket price", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Sort events" }),
      "price-low",
    );

    const headings = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(headings.indexOf("Budget Poetry Reading")).toBeLessThan(
      headings.indexOf("Summer Music Festival"),
    );
  });

  it("searches by a selected category chip", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    await screen.findByRole("heading", { name: "Summer Music Festival" });
    await user.click(screen.getByRole("button", { name: "Music" }));

    await waitFor(() => {
      expect(searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ category: "Music" }),
      );
    });
  });

  it.each([
    {
      timeZone: "UTC",
      expectedFrom: "2030-07-12T00:00:00.000Z",
      expectedTo: "2030-07-12T23:59:59.999Z",
    },
    {
      timeZone: "Asia/Kolkata",
      expectedFrom: "2030-07-11T18:30:00.000Z",
      expectedTo: "2030-07-12T18:29:59.999Z",
    },
  ])(
    "sends the complete selected local date as UTC bounds in $timeZone",
    async ({ timeZone, expectedFrom, expectedTo }) => {
      process.env.TZ = timeZone;
      const user = userEvent.setup();
      render(
        <MemoryRouter>
          <EventsPage />
        </MemoryRouter>,
      );

      await screen.findByRole("heading", { name: "Summer Music Festival" });
      fireEvent.change(screen.getByLabelText("From"), {
        target: { value: "2030-07-12" },
      });
      fireEvent.change(screen.getByLabelText("To"), {
        target: { value: "2030-07-12" },
      });
      await user.click(screen.getByRole("button", { name: "Apply filters" }));

      await waitFor(() => {
        expect(searchEvents).toHaveBeenCalledWith(
          expect.objectContaining({
            from: expectedFrom,
            to: expectedTo,
          }),
        );
      });
    },
  );
});
