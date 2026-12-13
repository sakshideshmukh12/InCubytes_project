import { z } from "zod";

export const createBookingSchema = z.object({
  tickets: z
    .number()
    .int("Tickets must be an integer")
    .min(1, "At least one ticket is required"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
