/** Estado de salud de un subsistema para la pantalla de diagnóstico. */
export type HealthLevel = "ok" | "warn" | "error";

export interface HealthResult {
  /** Nivel de severidad. */
  level: HealthLevel;
  /** Etiqueta corta (ej. "Conectada", "No configurado"). */
  label: string;
  /** Detalle legible, siempre libre de secretos. */
  detail: string;
}
