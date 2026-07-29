import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/server/auth/config";
import { register } from "./actions";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Registrate en PlayFinder.",
};

const ERROR_MESSAGES: Record<string, string> = {
  datos: "Revisá los datos: nombre, un email válido y una contraseña de 6+ caracteres.",
  existe: "Ya existe una cuenta con ese email.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect("/buscar");
  }

  const { error } = await searchParams;
  const errorMessage = error ? (ERROR_MESSAGES[error] ?? "No se pudo crear la cuenta.") : null;

  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden px-4 py-10">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />

      <form
        action={register}
        className="border-border bg-surface/60 animate-fade-in relative flex w-full max-w-md flex-col gap-4 rounded-2xl border p-6 shadow-2xl backdrop-blur-xl sm:p-8"
      >
        <div className="text-center">
          <Link href="/" className="text-2xl font-black tracking-tight">
            <span className="brand-gradient">PLAYFINDER</span>
          </Link>
          <p className="text-muted mt-2 text-sm">Creá tu cuenta para guardar tus plataformas.</p>
        </div>

        {errorMessage && (
          <p className="border-danger/40 bg-danger/10 text-danger rounded-lg border px-3 py-2 text-sm">
            {errorMessage}
          </p>
        )}

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-muted">Nombre</span>
          <input
            type="text"
            name="displayName"
            required
            minLength={2}
            autoComplete="name"
            className="border-border bg-surface-2 focus:border-primary focus:ring-primary/20 rounded-lg border px-3.5 py-2.5 outline-none transition-all focus:ring-4"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-muted">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            className="border-border bg-surface-2 focus:border-primary focus:ring-primary/20 rounded-lg border px-3.5 py-2.5 outline-none transition-all focus:ring-4"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-muted">Contraseña</span>
          <input
            type="password"
            name="password"
            required
            minLength={6}
            autoComplete="new-password"
            className="border-border bg-surface-2 focus:border-primary focus:ring-primary/20 rounded-lg border px-3.5 py-2.5 outline-none transition-all focus:ring-4"
          />
        </label>

        <button
          type="submit"
          className="bg-primary hover:bg-primary-hover mt-1 rounded-lg px-4 py-3 text-sm font-bold text-white shadow-lg transition-colors"
        >
          Crear cuenta
        </button>

        <p className="text-muted text-center text-sm">
          ¿Ya tenés cuenta?{" "}
          <Link href="/" className="text-foreground font-semibold hover:underline">
            Ingresar
          </Link>
        </p>
      </form>
    </main>
  );
}
