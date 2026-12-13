import type { RequestHandler } from "express";

import { prisma } from "../config/prisma.js";
import { verifyAccessToken } from "../modules/auth/auth.utils.js";

export const authenticate: RequestHandler = async (request, response, next) => {
  const authorization = request.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    response.status(401).json({ error: "Authentication required" });
    return;
  }

  const token = authorization.slice("Bearer ".length).trim();
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET must be configured");
  }

  let payload;
  try {
    payload = verifyAccessToken(token, secret);
  } catch {
    response.status(401).json({ error: "Invalid or expired token" });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    response.status(401).json({ error: "Invalid or expired token" });
    return;
  }

  request.user = user;
  next();
};

export const authorizeAdmin: RequestHandler = (request, response, next) => {
  if (!request.user) {
    response.status(401).json({ error: "Authentication required" });
    return;
  }

  if (request.user.role !== "ADMIN") {
    response.status(403).json({ error: "Administrator access required" });
    return;
  }

  next();
};
