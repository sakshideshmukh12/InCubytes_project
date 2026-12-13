export {};

declare global {
  namespace Express {
    interface AuthenticatedUser {
      id: string;
      name: string;
      email: string;
      role: "USER" | "ADMIN";
    }

    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
