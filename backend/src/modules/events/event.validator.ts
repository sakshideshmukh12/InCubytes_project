import { z } from "zod";

export const createEventSchema = z.object({
  code: z.string().trim().min(1, "Event code is required").toUpperCase(),
  name: z.string().trim().min(2, "Event name must contain at least 2 characters"),
  venue: z.string().trim().min(2, "Venue must contain at least 2 characters"),
  category: z.string().trim().min(2, "Category must contain at least 2 characters"),
  startsAt: z.string().datetime({ offset: true }).transform((value) => new Date(value)),
  ticketPrice: z.number().positive("Ticket price must be greater than zero"),
  availableSeats: z
    .number()
    .int("Available seats must be an integer")
    .min(1, "At least one seat is required"),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const eventSearchSchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: z.string().trim().optional(),
    from: z.string().datetime({ offset: true }).optional(),
    to: z.string().datetime({ offset: true }).optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
  })
  .refine(
    ({ minPrice, maxPrice }) =>
      minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice,
    {
      message: "Minimum price cannot exceed maximum price",
      path: ["minPrice"],
    },
  );

export type EventSearchInput = z.infer<typeof eventSearchSchema>;

export const updateEventSchema = createEventSchema
  .omit({ availableSeats: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.object({
  seats: z.number().int().positive("Seats must be a positive integer"),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
