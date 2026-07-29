/**
 * Utilidades para evitar filtrar secretos en logs, mensajes de error o UI.
 */

/** Lista de variables cuyo VALOR nunca debe aparecer en texto visible. */
const SECRET_ENV_KEYS = ["DATABASE_URL", "AUTH_SECRET", "TMDB_ACCESS_TOKEN"] as const;

/**
 * Reemplaza cualquier aparición de un valor secreto (tomado de process.env)
 * dentro de `text` por "***". Útil para sanear mensajes de error que pudieran
 * contener, por ejemplo, la cadena de conexión con la contraseña.
 */
export function redactSecrets(text: string): string {
  let output = text;
  for (const key of SECRET_ENV_KEYS) {
    const value = process.env[key];
    if (value && value.length > 0) {
      output = output.split(value).join("***");
    }
  }
  return output;
}

/**
 * Convierte un error desconocido en un mensaje legible y SIN secretos.
 */
export function toSafeMessage(error: unknown, fallback = "Error desconocido."): string {
  if (error instanceof Error) {
    return redactSecrets(error.message) || fallback;
  }
  if (typeof error === "string") {
    return redactSecrets(error) || fallback;
  }
  return fallback;
}

/**
 * Describe un secreto sin revelarlo: solo indica su longitud.
 * Ejemplo: "presente (40 caracteres)".
 */
export function describeSecretPresence(value: string | undefined): string {
  if (!value || value.length === 0) {
    return "ausente";
  }
  return `presente (${value.length} caracteres)`;
}
