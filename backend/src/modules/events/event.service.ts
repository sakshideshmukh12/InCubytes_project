import { Prisma } from "../../generated/prisma/client.js";

import { prisma } from "../../config/prisma.js";
import { AppError } from "../../errors/app-error.js";
import type {
  AddSeatsInput,
  CreateEventInput,
  EventSearchInput,
  UpdateEventInput,
} from "./event.validator.js";

export async function createEvent(input: CreateEventInput) {
  try {
    const event = await prisma.event.create({
      data: input,
    });

    return event;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(409, "Event code already exists");
    }

    throw error;
  }
}

export async function listUpcomingEvents() {
  return prisma.event.findMany({
    where: { startsAt: { gt: new Date() } },
    orderBy: { startsAt: "asc" },
  });
}

export async function searchUpcomingEvents(filters: EventSearchInput) {
  const startsAt: Prisma.DateTimeFilter = { gt: new Date() };

  if (filters.from) {
    startsAt.gte = new Date(filters.from);
  }
  if (filters.to) {
    startsAt.lte = new Date(filters.to);
  }

  return prisma.event.findMany({
    where: {
      startsAt,
      ...(filters.name
        ? { name: { contains: filters.name, mode: "insensitive" } }
        : {}),
      ...(filters.venue
        ? { venue: { contains: filters.venue, mode: "insensitive" } }
        : {}),
      ...(filters.category
        ? { category: { contains: filters.category, mode: "insensitive" } }
        : {}),
      ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
        ? {
            ticketPrice: {
              ...(filters.minPrice !== undefined
                ? { gte: filters.minPrice }
                : {}),
              ...(filters.maxPrice !== undefined
                ? { lte: filters.maxPrice }
                : {}),
            },
          }
        : {}),
    },
    orderBy: { startsAt: "asc" },
  });
}

export async function getEventById(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
}

export async function updateEvent(id: string, input: UpdateEventInput) {
  try {
    return await prisma.event.update({
      where: { id },
      data: {
        ...(input.code !== undefined ? { code: input.code } : {}),
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.venue !== undefined ? { venue: input.venue } : {}),
        ...(input.category !== undefined ? { category: input.category } : {}),
        ...(input.startsAt !== undefined ? { startsAt: input.startsAt } : {}),
        ...(input.ticketPrice !== undefined
          ? { ticketPrice: input.ticketPrice }
          : {}),
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new AppError(404, "Event not found");
      }
      if (error.code === "P2002") {
        throw new AppError(409, "Event code already exists");
      }
    }

    throw error;
  }
}

export async function addEventSeats(id: string, input: AddSeatsInput) {
  try {
    return await prisma.event.update({
      where: { id },
      data: { availableSeats: { increment: input.seats } },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      throw new AppError(404, "Event not found");
    }

    throw error;
  }
}

export async function deleteEvent(id: string) {
  const event = await prisma.event.findUnique({
    where: { id },
    select: { id: true, _count: { select: { bookings: true } } },
  });

  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event._count.bookings > 0) {
    throw new AppError(409, "Cannot delete an event with bookings");
  }

  try {
    await prisma.event.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new AppError(404, "Event not found");
      }
      if (error.code === "P2003" || error.code === "P2014") {
        throw new AppError(409, "Cannot delete an event with bookings");
      }
    }

    throw error;
  }
}
