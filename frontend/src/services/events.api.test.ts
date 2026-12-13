import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "./api";
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from "./events.api";
import { axiosResponse } from "../test/axios-response";
import type { Event } from "../types";

vi.mock("./api", () => ({
  api: {
    delete: vi.fn(),
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

const event: Event = {
  id: "event-1",
  code: "MUSIC-2030",
  name: "Summer Music Festival",
  venue: "Riverside Park",
  category: "Music",
  startsAt: "2030-07-12T18:00:00.000Z",
  ticketPrice: "49.50",
  availableSeats: 120,
};

describe("events API", () => {
  beforeEach(() => {
    vi.mocked(api.delete).mockReset();
    vi.mocked(api.get).mockReset();
    vi.mocked(api.post).mockReset();
    vi.mocked(api.put).mockReset();
  });

  it("lists upcoming events", async () => {
    vi.mocked(api.get).mockResolvedValue(axiosResponse({ events: [event] }));

    await expect(listEvents()).resolves.toEqual([event]);
    expect(api.get).toHaveBeenCalledWith("/events");
  });

  it("omits empty event search filters", async () => {
    vi.mocked(api.get).mockResolvedValue(axiosResponse({ events: [event] }));

    await expect(
      searchEvents({ name: "Music", venue: "", from: "", minPrice: "10" }),
    ).resolves.toEqual([event]);
    expect(api.get).toHaveBeenCalledWith("/events/search", {
      params: { name: "Music", minPrice: "10" },
    });
  });

  it("gets one event by ID", async () => {
    vi.mocked(api.get).mockResolvedValue(axiosResponse({ event }));

    await expect(getEvent("event-1")).resolves.toEqual(event);
    expect(api.get).toHaveBeenCalledWith("/events/event-1");
  });

  it("creates and updates events", async () => {
    vi.mocked(api.post).mockResolvedValue(axiosResponse({ event }));
    vi.mocked(api.put).mockResolvedValue(axiosResponse({ event }));
    const payload = {
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      startsAt: event.startsAt,
      ticketPrice: 49.5,
    };

    await expect(createEvent(payload)).resolves.toEqual(event);
    await expect(updateEvent("event-1", { name: "Updated" })).resolves.toEqual(
      event,
    );
    expect(api.post).toHaveBeenCalledWith("/events", payload);
    expect(api.put).toHaveBeenCalledWith("/events/event-1", {
      name: "Updated",
    });
  });

  it("deletes an event and adds seats", async () => {
    vi.mocked(api.delete).mockResolvedValue(axiosResponse(undefined));
    vi.mocked(api.post).mockResolvedValue(axiosResponse({ event }));

    await expect(deleteEvent("event-1")).resolves.toBeUndefined();
    await expect(addEventSeats("event-1", 5)).resolves.toEqual(event);
    expect(api.delete).toHaveBeenCalledWith("/events/event-1");
    expect(api.post).toHaveBeenCalledWith("/events/event-1/add-seats", {
      seats: 5,
    });
  });
});
