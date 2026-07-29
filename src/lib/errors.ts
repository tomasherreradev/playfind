/**
 * Errores de dominio de PlayFinder.
 *
 * Permiten distinguir fallos esperables (ej. TMDB caído, no encontrado) del
 * resto, y mapearlos a respuestas HTTP adecuadas en la capa de rutas.
 */

export class AppError extends Error {
  /** Código HTTP sugerido. */
  readonly status: number;
  /** Código estable para el cliente/logs. */
  readonly code: string;

  constructor(message: string, options: { status?: number; code?: string; cause?: unknown } = {}) {
    super(message, { cause: options.cause });
    this.name = this.constructor.name;
    this.status = options.status ?? 500;
    this.code = options.code ?? "APP_ERROR";
  }
}

/** Error al comunicarse con TMDB. */
export class TmdbError extends AppError {
  constructor(message: string, options: { status?: number; cause?: unknown } = {}) {
    super(message, {
      status: options.status ?? 502,
      code: "TMDB_ERROR",
      cause: options.cause,
    });
  }
}

/** Recurso no encontrado. */
export class NotFoundError extends AppError {
  constructor(message = "Recurso no encontrado.") {
    super(message, { status: 404, code: "NOT_FOUND" });
  }
}

/** Acción no autorizada (sin sesión). */
export class UnauthorizedError extends AppError {
  constructor(message = "No autorizado.") {
    super(message, { status: 401, code: "UNAUTHORIZED" });
  }
}
