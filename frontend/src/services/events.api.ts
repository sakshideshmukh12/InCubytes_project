import { api } from "./api";
import type { Event } from "../types";

export type EventFilters = {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
};

export type EventPayload = {
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  ticketPrice: number;
  availableSeats?: number;
};

export async function listEvents(): Promise<Event[]> {
  const response = await api.get<{ events: Event[] }>("/events");
  return response.data.events;
}

export async function searchEvents(filters: EventFilters): Promise<Event[]> {
  const query = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== ""),
  );
  const response = await api.get<{ events: Event[] }>("/events/search", {
    params: query,
  });
  return response.data.events;
}

export async function getEvent(id: string): Promise<Event> {
  const response = await api.get<{ event: Event }>(`/events/${id}`);
  return response.data.event;
}

export async function createEvent(payload: EventPayload): Promise<Event> {
  const response = await api.post<{ event: Event }>("/events", payload);
  return response.data.event;
}

export async function updateEvent(
  id: string,
  payload: Partial<EventPayload>,
): Promise<Event> {
  const response = await api.put<{ event: Event }>(`/events/${id}`, payload);
  return response.data.event;
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
}

export async function addEventSeats(id: string, seats: number): Promise<Event> {
  const response = await api.post<{ event: Event }>(`/events/${id}/add-seats`, {
    seats,
  });
  return response.data.event;
}
