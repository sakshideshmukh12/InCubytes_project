ALTER TABLE "Event"
ADD CONSTRAINT "Event_availableSeats_nonnegative_check"
CHECK ("availableSeats" >= 0);

ALTER TABLE "Event"
ADD CONSTRAINT "Event_ticketPrice_nonnegative_check"
CHECK ("ticketPrice" >= 0);

ALTER TABLE "Booking"
ADD CONSTRAINT "Booking_ticketCount_positive_check"
CHECK ("ticketCount" >= 1);

ALTER TABLE "Booking"
ADD CONSTRAINT "Booking_totalPrice_nonnegative_check"
CHECK ("totalPrice" >= 0);
