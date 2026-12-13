import { z } from "zod";

const commonWeakPasswords = new Set([
  "password",
  "password123",
  "password1234",
  "123456789012",
  "qwerty123456",
]);

export const registrationPasswordSchema = z
  .string()
  .min(12, "Password must contain at least 12 characters")
  .refine((password) => !commonWeakPasswords.has(password.toLowerCase()), {
    message: "Password is too common",
  });

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  password: registrationPasswordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
