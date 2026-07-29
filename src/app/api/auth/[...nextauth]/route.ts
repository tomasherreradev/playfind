/**
 * Route handler de Auth.js (NextAuth v5).
 *
 * Expone los endpoints internos de autenticación bajo /api/auth/*.
 * La configuración vive en @/server/auth/config.
 */
import { handlers } from "@/server/auth/config";

export const { GET, POST } = handlers;
