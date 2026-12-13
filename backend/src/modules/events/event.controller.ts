import type { Request, RequestHandler, Response } from "express";

import {
  addEventSeats,
  createEvent,
  deleteEvent,
  getEventById,
  listUpcomingEvents,
  searchUpcomingEvents,
  updateEvent,
} from "./event.service.js";
import {
  addSeatsSchema,
  createEventSchema,
  eventSearchSchema,
  updateEventSchema,
} from "./event.validator.js";

function getEventId(request: Request, response: Response): string | undefined {
  const id = request.params.id;

  if (typeof id !== "string") {
    response.status(400).json({ error: "Invalid event ID" });
    return undefined;
  }

  return id;
}

export const create: RequestHandler = async (request, response) => {
  const result = createEventSchema.safeParse(request.body);

  if (!result.success) {
    response.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }

  const event = await createEvent(result.data);
  response.status(201).json({ event });
};

export const listUpcoming: RequestHandler = async (_request, response) => {
  const events = await listUpcomingEvents();
  response.status(200).json({ events });
};

export const search: RequestHandler = async (request, response) => {
  const result = eventSearchSchema.safeParse(request.query);

  if (!result.success) {
    response.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }

  const events = await searchUpcomingEvents(result.data);
  response.status(200).json({ events });
};

export const getById: RequestHandler = async (request, response) => {
  const id = getEventId(request, response);
  if (!id) {
    return;
  }

  const event = await getEventById(id);
  response.status(200).json({ event });
};

export const update: RequestHandler = async (request, response) => {
  const result = updateEventSchema.safeParse(request.body);

  if (!result.success) {
    response.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }

  const id = getEventId(request, response);
  if (!id) {
    return;
  }

  const event = await updateEvent(id, result.data);
  response.status(200).json({ event });
};

export const addSeats: RequestHandler = async (request, response) => {
  const result = addSeatsSchema.safeParse(request.body);

  if (!result.success) {
    response.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }

  const id = getEventId(request, response);
  if (!id) {
    return;
  }

  const event = await addEventSeats(id, result.data);
  response.status(200).json({ event });
};

export const remove: RequestHandler = async (request, response) => {
  const id = getEventId(request, response);
  if (!id) {
    return;
  }

  await deleteEvent(id);
  response.status(204).end();
};
