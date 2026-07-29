"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/server/auth/config";

/** Inicia sesión con credenciales. Redirige a /buscar o vuelve con error. */
export async function authenticate(formData: FormData): Promise<void> {
  try {
    await signIn("credentials", {
      identifier: formData.get("identifier"),
      password: formData.get("password"),
      redirectTo: "/buscar",
    });
  } catch (error) {
    // AuthError = credenciales inválidas u otro fallo de autenticación.
    if (error instanceof AuthError) {
      redirect("/?error=1");
    }
    // El resto (incluido NEXT_REDIRECT del signIn exitoso) debe propagarse.
    throw error;
  }
}

/** Cierra la sesión y vuelve al login. */
export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
