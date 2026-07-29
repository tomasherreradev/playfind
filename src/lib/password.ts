/**
 * Utilidades de contraseñas (hash + verificación) con bcryptjs.
 *
 * bcryptjs es JS puro (sin binarios nativos), por lo que funciona en Windows/
 * XAMPP y en el runtime de Node de Next sin compilación. Función pura respecto
 * al entorno: se puede usar tanto en el seed (tsx) como en el servidor.
 */
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

/** Genera el hash de una contraseña en texto plano. */
export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/** Verifica una contraseña contra su hash. Devuelve false si el hash es nulo. */
export function verifyPassword(plain: string, hash: string | null | undefined): Promise<boolean> {
  if (!hash) {
    return Promise.resolve(false);
  }
  return bcrypt.compare(plain, hash);
}
