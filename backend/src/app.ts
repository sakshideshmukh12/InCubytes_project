import cors from "cors";
import express from "express";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { errorHandler } from "./middleware/error-handler.js";
import { eventRoutes } from "./modules/events/event.routes.js";
import { bookingRoutes } from "./modules/bookings/booking.routes.js";

export const app = express();

const defaultOrigins =
  process.env.NODE_ENV === "production"
    ? ""
    : "http://localhost:5173,http://127.0.0.1:5173";
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS ?? defaultOrigins)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, origin === undefined || allowedOrigins.has(origin));
    },
  }),
);
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api", bookingRoutes);

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    status: "ok",
    service: "event-ticket-booking-api",
  });
});

app.use((_request, response) => {
  response.status(404).json({ error: "Not found" });
});

app.use(errorHandler);
