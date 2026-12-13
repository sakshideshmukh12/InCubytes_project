import { describe, expect, it } from "vitest";

import {
  addSeatsSchema,
  createEventSchema,
  eventSearchSchema,
  updateEventSchema,
} from "../../src/modules/events/event.validator.js";

const eventInput = {
  code: "MUSIC-2030",
  name: "Summer Music Festival",
  venue: "Riverside Park",
  category: "Music",
  startsAt: "2030-07-12T18:00:00.000Z",
  ticketPrice: 49.5,
  availableSeats: 100,
};

describe("event numeric validation", () => {
  it("accepts JSON numbers for prices and seats", () => {
    expect(createEventSchema.safeParse(eventInput).success).toBe(true);
    expect(addSeatsSchema.safeParse({ seats: 5 }).success).toBe(true);
  });

  it.each([
    ["ticketPrice", "49.5"],
    ["ticketPrice", true],
    ["availableSeats", "100"],
    ["availableSeats", true],
  ])("rejects non-number %s values", (field, value) => {
    expect(
      createEventSchema.safeParse({ ...eventInput, [field]: value }).success,
    ).toBe(false);
  });

  it.each(["5", true, null])("rejects non-number added seats: %s", (seats) => {
    expect(addSeatsSchema.safeParse({ seats }).success).toBe(false);
  });

  it("rejects numeric strings in event updates", () => {
    expect(updateEventSchema.safeParse({ ticketPrice: "49.5" }).success).toBe(
      false,
    );
  });

  it("continues accepting numeric query parameters", () => {
    expect(eventSearchSchema.safeParse({ minPrice: "10.5" }).success).toBe(true);
  });

  it("rejects negative and reversed price filters", () => {
    expect(eventSearchSchema.safeParse({ minPrice: "-1" }).success).toBe(false);
    expect(
      eventSearchSchema.safeParse({ minPrice: "25", maxPrice: "10" }).success,
    ).toBe(false);
  });
});
