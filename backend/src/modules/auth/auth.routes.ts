import { Router } from "express";

import { createLoginRateLimiter } from "../../middleware/login-rate-limiter.js";
import { login, register } from "./auth.controller.js";

export const authRoutes = Router();

authRoutes.post("/register", register);
authRoutes.post("/login", createLoginRateLimiter(), login);
