import { api } from "./api";
import type { User } from "../types";

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export async function registerAccount(payload: RegisterPayload) {
  const response = await api.post<{ user: User }>("/auth/register", payload);
  return response.data.user;
}

export async function loginAccount(payload: LoginPayload) {
  const response = await api.post<{ accessToken: string; user: User }>(
    "/auth/login",
    payload,
  );
  return response.data;
}
