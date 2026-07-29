/**
 * Validación centralizada de variables de entorno con Zod.
 *
 * Distingue:
 *   - Variables privadas del servidor (nunca llegan al cliente).
 *   - Variables públicas (prefijo NEXT_PUBLIC_).
 *   - Entorno de desarrollo vs producción (reglas más estrictas en prod).
 *
 * Reglas de seguridad:
 *   - Si falta una variable obligatoria, la app falla con un mensaje CLARO.
 *   - Nunca se imprimen los VALORES de los secretos (solo el nombre/mensaje).
 *   - Acceder a una variable de servidor desde el cliente lanza un error.
 *
 * La validación es PEREZOSA: se ejecuta la primera vez que se lee una propiedad
 * de `env`, no al importar el módulo. Los esquemas puros viven en
 * `./env.schema` (sin efectos secundarios) para poder testearlos aisladamente.
 */
import type { z } from "zod";
import { clientSchema, serverSchemaWithRules, type Env } from "./env.schema";

export {
  clientSchema,
  serverSchema,
  serverSchemaWithRules,
  type ClientEnv,
  type Env,
  type ServerEnv,
} from "./env.schema";

const CLIENT_PREFIX = "NEXT_PUBLIC_";
const isServer = typeof window === "undefined";

/**
 * Se referencian las claves NEXT_PUBLIC_* de forma literal para que Next.js
 * pueda inlinearlas en el bundle del cliente.
 */
const runtimeEnv = {
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  AUTH_SECRET: process.env.AUTH_SECRET,
  AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST,
  TMDB_ACCESS_TOKEN: process.env.TMDB_ACCESS_TOKEN,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
};

/** Formatea errores mostrando SOLO ruta y mensaje (nunca el valor). */
function formatIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `  • ${issue.path.join(".") || "(raíz)"}: ${issue.message}`)
    .join("\n");
}

function validateEnv(): Env {
  const parsed = isServer
    ? serverSchemaWithRules.and(clientSchema).safeParse(runtimeEnv)
    : clientSchema.safeParse(runtimeEnv);

  if (!parsed.success) {
    const scope = isServer ? "servidor" : "cliente";
    // Se registran nombres y mensajes, nunca los valores/secretos.
    console.error(
      `\n❌ Variables de entorno inválidas (${scope}):\n${formatIssues(parsed.error)}\n`,
    );
    throw new Error(
      "Configuración de entorno inválida. Revisá tu archivo .env (ver .env.example).",
    );
  }

  return parsed.data as Env;
}

let cache: Env | undefined;

function getValidatedEnv(): Env {
  cache ??= validateEnv();
  return cache;
}

/**
 * Objeto de entorno validado (validación perezosa en el primer acceso).
 *
 * Nota: la pantalla de diagnóstico NO usa este objeto (usa comprobaciones
 * tolerantes a fallos en `@/server/health`) para poder mostrarse aunque falte
 * configuración.
 */
export const env: Env = new Proxy({} as Env, {
  get(_target, prop) {
    if (typeof prop !== "string") {
      return undefined;
    }
    if (!isServer && !prop.startsWith(CLIENT_PREFIX)) {
      throw new Error(
        `❌ Se intentó acceder a la variable de servidor "${prop}" desde el cliente. ` +
          `Las variables sin prefijo ${CLIENT_PREFIX} solo están disponibles en el servidor.`,
      );
    }
    return Reflect.get(getValidatedEnv(), prop);
  },
});
