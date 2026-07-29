/**
 * Configuración de Auth.js (NextAuth v5) con proveedor de credenciales.
 *
 * - Estrategia JWT (necesaria para Credentials): la sesión no se persiste en la
 *   tabla `sessions`; el usuario sí vive en `users` (email + passwordHash).
 * - `authorize` valida contra la base con bcrypt.
 * - Los callbacks exponen `id` y `name` en el token y en la sesión.
 *
 * El secreto (AUTH_SECRET) lo toma Auth.js del entorno automáticamente.
 */
import "server-only";

import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { loginSchema } from "@/schemas/auth";
import { findByEmailOrDisplayName } from "@/repositories/user-repository";
import { verifyPassword } from "@/lib/password";

export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/",
  },
  providers: [
    Credentials({
      name: "Credenciales",
      credentials: {
        identifier: { label: "Usuario o email", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) {
          return null;
        }

        const user = await findByEmailOrDisplayName(parsed.data.identifier);
        if (!user) {
          return null;
        }

        const valid = await verifyPassword(parsed.data.password, user.passwordHash);
        if (!valid) {
          return null;
        }

        return {
          id: user.id,
          name: user.displayName ?? user.email,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
