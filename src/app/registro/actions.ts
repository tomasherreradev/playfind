"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { hashPassword } from "@/lib/password";
import { createUser, findByEmail } from "@/repositories/user-repository";
import { registerSchema } from "@/schemas/auth";
import { signIn } from "@/server/auth/config";

/** Crea una cuenta nueva (guardada en la BD) e inicia sesión. */
export async function register(formData: FormData): Promise<void> {
  const parsed = registerSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/registro?error=datos");
  }

  const existing = await findByEmail(parsed.data.email);
  if (existing) {
    redirect("/registro?error=existe");
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await createUser({
    email: parsed.data.email,
    displayName: parsed.data.displayName,
    passwordHash,
  });

  try {
    await signIn("credentials", {
      identifier: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/mis-plataformas",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/");
    }
    throw error;
  }
}
