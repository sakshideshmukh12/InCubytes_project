import {
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { loginAccount, type LoginPayload } from "../services/auth.api";
import type { User } from "../types";
import { AuthContext } from "./auth-context";

function isUser(value: unknown): value is User {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.email === "string" &&
    (candidate.role === "USER" || candidate.role === "ADMIN") &&
    typeof candidate.createdAt === "string"
  );
}

function getStoredUser(): User | null {
  const stored = window.localStorage.getItem("event-ticket-user");
  if (!stored) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    if (isUser(parsed)) {
      return parsed;
    }
  } catch (error) {
    console.error("Could not read the saved user session", error);
  }

  window.localStorage.removeItem("event-ticket-user");
  window.localStorage.removeItem("event-ticket-token");
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(getStoredUser);

  async function signIn(credentials: LoginPayload) {
    const result = await loginAccount(credentials);
    window.localStorage.setItem("event-ticket-token", result.accessToken);
    window.localStorage.setItem("event-ticket-user", JSON.stringify(result.user));
    setUser(result.user);
  }

  function signOut() {
    window.localStorage.removeItem("event-ticket-token");
    window.localStorage.removeItem("event-ticket-user");
    setUser(null);
  }

  const value = useMemo(() => ({ user, signIn, signOut }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
