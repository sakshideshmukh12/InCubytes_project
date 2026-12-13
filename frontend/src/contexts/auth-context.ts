import { createContext } from "react";

import type { LoginPayload } from "../services/auth.api";
import type { User } from "../types";

export type AuthContextValue = {
  user: User | null;
  signIn: (credentials: LoginPayload) => Promise<void>;
  signOut: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
