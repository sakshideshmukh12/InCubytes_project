import type { ErrorRequestHandler } from "express";

import { AppError } from "../errors/app-error.js";

function isMalformedJson(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  );
}

export const errorHandler: ErrorRequestHandler = (
  error,
  _request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    response.status(error.statusCode).json({ error: error.message });
    return;
  }

  if (isMalformedJson(error)) {
    response.status(400).json({ error: "Invalid JSON request body" });
    return;
  }

  console.error(error);
  response.status(500).json({ error: "Internal server error" });
};
