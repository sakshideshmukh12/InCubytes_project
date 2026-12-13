import { Router } from "express";

import { authenticate } from "../../middleware/authenticate.js";
import { book, cancel, mine } from "./booking.controller.js";

export const bookingRoutes = Router();

bookingRoutes.post("/events/:id/book", authenticate, book);
bookingRoutes.get("/bookings/me", authenticate, mine);
bookingRoutes.post("/bookings/:id/cancel", authenticate, cancel);
