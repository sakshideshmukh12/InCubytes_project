import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createEvent, getEvent, updateEvent } from "../services/events.api";
import { EventFormPage } from "./EventFormPage";

declare const process: {
  env: Record<string, string | undefined>;
};

vi.mock("../services/events.api", () => ({
  createEvent: vi.fn(),
  getEvent: vi.fn(),
  updateEvent: vi.fn(),
}));

const originalTimeZone = process.env.TZ;
const eventFixture = {
  id: "event-1",
  code: "MUSIC-2030",
  name: "Summer Music Festival",
  venue: "Riverside Park",
  category: "Music",
  startsAt: "2030-07-12T18:00:30.456Z",
  ticketPrice: "49.50",
  availableSeats: 120,
};

function renderEditForm() {
  return render(
    <MemoryRouter initialEntries={["/admin/events/event-1/edit"]}>
      <Routes>
        <Route path="/admin/events/:id/edit" element={<EventFormPage />} />
        <Route path="/admin/events" element={<h1>Event management</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("EventFormPage datetime-local conversion", () => {
  beforeEach(() => {
    vi.mocked(getEvent).mockResolvedValue(eventFixture);
    vi.mocked(updateEvent).mockResolvedValue(eventFixture);
    vi.mocked(createEvent).mockResolvedValue(eventFixture);
  });

  afterEach(() => {
    if (originalTimeZone === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTimeZone;
    }
    vi.clearAllMocks();
  });

  it("preserves an unchanged event time in UTC+05:30", async () => {
    process.env.TZ = "Asia/Kolkata";
    renderEditForm();

    const dateTimeInput = await screen.findByLabelText<HTMLInputElement>("Date and time");
    const displayedValue = dateTimeInput.value;

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(updateEvent).toHaveBeenCalled());

    const savedPayload = vi.mocked(updateEvent).mock.calls[0]?.[1];
    expect({
      displayedValue,
      savedStartsAt: savedPayload?.startsAt,
    }).toEqual({
      displayedValue: "2030-07-12T23:30",
      savedStartsAt: "2030-07-12T18:00:30.456Z",
    });
  });

  it("preserves an unchanged event time in UTC", async () => {
    process.env.TZ = "UTC";
    renderEditForm();

    const dateTimeInput = await screen.findByLabelText("Date and time");
    expect(dateTimeInput).toHaveValue("2030-07-12T18:00");

    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(updateEvent).toHaveBeenCalledWith(
        "event-1",
        expect.objectContaining({ startsAt: "2030-07-12T18:00:30.456Z" }),
      );
    });
  });

  it("converts a genuinely changed local time back to UTC", async () => {
    process.env.TZ = "Asia/Kolkata";
    renderEditForm();

    const dateTimeInput = await screen.findByLabelText("Date and time");
    fireEvent.change(dateTimeInput, {
      target: { value: "2030-07-13T00:15" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(updateEvent).toHaveBeenCalledWith(
        "event-1",
        expect.objectContaining({ startsAt: "2030-07-12T18:45:00.000Z" }),
      );
    });
  });
});
