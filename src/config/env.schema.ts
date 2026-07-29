/**
 * Esquemas Zod para las variables de entorno.
 *
 * Este módulo NO tiene efectos secundarios (no valida `process.env` al
 * importarse), por lo que puede usarse de forma segura desde tests y desde
 * `env.ts` (que sí construye el objeto validado).
 */
import { z } from "zod";

/** Coerción segura de "true"/"false" a booleano. */
const booleanFromString = z.enum(["true", "false"]).transform((value) => value === "true");

/** Esquema de variables privadas del servidor. */
export const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z
    .string({ required_error: "DATABASE_URL es obligatoria" })
    .min(1, "DATABASE_URL es obligatoria")
    .url("DATABASE_URL debe ser una URL de conexión válida"),
  AUTH_SECRET: z
    .string({ required_error: "AUTH_SECRET es obligatoria" })
    .min(1, "AUTH_SECRET es obligatoria"),
  AUTH_TRUST_HOST: booleanFromString.optional().default("false"),
  TMDB_ACCESS_TOKEN: z
    .string({ required_error: "TMDB_ACCESS_TOKEN es obligatoria" })
    .min(1, "TMDB_ACCESS_TOKEN es obligatoria"),
});

/** Esquema de variables públicas (expuestas al navegador). */
export const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z
    .string({ required_error: "NEXT_PUBLIC_APP_URL es obligatoria" })
    .url("NEXT_PUBLIC_APP_URL debe ser una URL válida"),
});

/** Reglas extra dependientes del entorno (producción es más estricta). */
export const serverSchemaWithRules = serverSchema.superRefine((value, ctx) => {
  if (value.NODE_ENV === "production" && value.AUTH_SECRET.length < 32) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["AUTH_SECRET"],
      message: "En producción AUTH_SECRET debe tener al menos 32 caracteres.",
    });
  }
});

export type ServerEnv = z.infer<typeof serverSchema>;
export type ClientEnv = z.infer<typeof clientSchema>;
export type Env = ServerEnv & ClientEnv;
