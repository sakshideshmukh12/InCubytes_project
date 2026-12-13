import { Router } from "express";

import { authenticate, authorizeAdmin } from "../../middleware/authenticate.js";
import {
  addSeats,
  create,
  getById,
  listUpcoming,
  remove,
  search,
  update,
} from "./event.controller.js";

export const eventRoutes = Router();

eventRoutes.get("/search", authenticate, search);
eventRoutes.get("/", authenticate, listUpcoming);
eventRoutes.post("/", authenticate, authorizeAdmin, create);
eventRoutes.post("/:id/add-seats", authenticate, authorizeAdmin, addSeats);
eventRoutes.get("/:id", authenticate, getById);
eventRoutes.put("/:id", authenticate, authorizeAdmin, update);
eventRoutes.delete("/:id", authenticate, authorizeAdmin, remove);
