/**
 * Esquemas Zod para autenticación (login y registro).
 * Se usan en las Server Actions y en el `authorize` de Auth.js.
 */
import { z } from "zod";

/** El identificador de login puede ser el email o el nombre de usuario. */
export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Ingresá tu usuario o email.")
    .max(320, "Demasiado largo."),
  password: z.string().min(1, "Ingresá tu contraseña.").max(200, "Demasiado larga."),
});

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(120, "El nombre es demasiado largo."),
  email: z.string().trim().toLowerCase().email("Email inválido.").max(320),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres.")
    .max(200, "La contraseña es demasiado larga."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
