/**
 * Normalización determinista de nombres de plataformas.
 *
 * Se usa para matchear nombres internos con denominaciones externas (TMDB) sin
 * coincidencias ambiguas. Es una función PURA (sin estado, sin efectos) para
 * poder testearla fácilmente.
 *
 * Reglas:
 *   - Quita tildes/diacríticos.
 *   - Convierte a minúsculas.
 *   - Reemplaza "+" por "plus".
 *   - Reemplaza cualquier signo/carácter no alfanumérico por un espacio.
 *   - Reduce espacios múltiples a uno solo y recorta extremos.
 *
 * Ejemplos:
 *   "Disney+"            -> "disney plus"
 *   "Disney Plus"        -> "disney plus"
 *   "Amazon Prime Video" -> "amazon prime video"
 *   "Paramount+"         -> "paramount plus"
 *   "Apple TV+"          -> "apple tv plus"
 *   "MUBI"               -> "mubi"
 */
export function normalizeProviderName(input: string): string {
  return input
    .normalize("NFD") // separa diacríticos de sus letras base
    .replace(/[\u0300-\u036f]/g, "") // elimina los diacríticos
    .toLowerCase()
    .replace(/\+/g, " plus ") // "+" -> "plus" (con espacios para separar)
    .replace(/[^a-z0-9]+/g, " ") // cualquier otro símbolo -> espacio
    .trim()
    .replace(/\s+/g, " "); // colapsa espacios múltiples
}
