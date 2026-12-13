import type { RequestHandler } from "express";

import { loginUser, registerUser } from "./auth.service.js";
import { loginSchema, registerSchema } from "./auth.validator.js";

export const register: RequestHandler = async (request, response) => {
  const result = registerSchema.safeParse(request.body);

  if (!result.success) {
    response.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }

  const user = await registerUser(result.data);
  response.status(201).json({ user });
};

export const login: RequestHandler = async (request, response) => {
  const result = loginSchema.safeParse(request.body);

  if (!result.success) {
    response.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }

  const loginResult = await loginUser(result.data);
  response.status(200).json(loginResult);
};
