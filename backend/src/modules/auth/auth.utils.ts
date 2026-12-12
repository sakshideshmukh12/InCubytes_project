import jwt from "jsonwebtoken";

export type AccessTokenPayload = {
  userId: string;
  role: "USER" | "ADMIN";
};

export function signAccessToken(
  payload: AccessTokenPayload,
  secret: string,
): string {
  return jwt.sign(payload, secret, { expiresIn: "1h" });
}

export function verifyAccessToken(
  token: string,
  secret: string,
): AccessTokenPayload {
  const decoded = jwt.verify(token, secret);

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    (decoded.role !== "USER" && decoded.role !== "ADMIN")
  ) {
    throw new Error("Invalid access token payload");
  }

  return {
    userId: decoded.userId,
    role: decoded.role,
  };
}
