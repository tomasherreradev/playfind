import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { APP_NAME } from "@/config/constants";
import { auth } from "@/server/auth/config";
import { authenticate } from "@/app/login/actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${APP_NAME} — ¿Dónde lo veo?`,
};

const FEATURES = [
  {
    icon: "🔎",
    title: "Todo en un solo lugar",
    description: "Buscá una peli o serie y enterate al instante en qué plataforma verla en Argentina.",
  },
  {
    icon: "🎯",
    title: "Según tus suscripciones",
    description: "Elegí tus plataformas y filtrá para ver solo lo que ya podés mirar.",
  },
  {
    icon: "🍿",
    title: "Buscá como quieras",
    description: "Por nombre, género o actor. Con portadas, sinopsis, puntaje y disponibilidad.",
  },
];

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect("/buscar");
  }

  const { error } = await searchParams;

  return (
    <main className="relative flex min-h-dvh w-full items-center overflow-hidden">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="from-background pointer-events-none absolute inset-0 bg-gradient-to-t via-transparent to-transparent"
        aria-hidden
      />

      <div className="animate-fade-in relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-16">
        {/* Descripción */}
        <section className="order-2 lg:order-1">
          <div className="mb-6 flex items-center gap-2">
            <span className="from-accent to-primary flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-lg font-black text-white shadow-lg">
              P
            </span>
            <span className="text-2xl font-black tracking-tight">
              <span className="brand-gradient">PLAYFINDER</span>
            </span>
          </div>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Dejá de saltar
            <br />
            <span className="brand-gradient">de app en app.</span>
          </h1>
          <p className="text-muted mt-5 max-w-md text-lg leading-relaxed">
            PlayFinder centraliza el catálogo de streaming en{" "}
            <span className="text-foreground font-semibold">Argentina</span>. Un solo lugar para
            descubrir dónde ver cada película y serie.
          </p>

          <ul className="mt-8 space-y-4">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex items-start gap-3">
                <span className="bg-surface-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg">
                  {feature.icon}
                </span>
                <div>
                  <p className="text-sm font-semibold">{feature.title}</p>
                  <p className="text-muted text-sm">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Login */}
        <section className="order-1 lg:order-2">
          <form
            action={authenticate}
            className="border-border bg-surface/60 mx-auto flex w-full max-w-md flex-col gap-4 rounded-2xl border p-6 shadow-2xl backdrop-blur-xl sm:p-8"
          >
            <div>
              <h2 className="text-xl font-bold">Iniciar sesión</h2>
              <p className="text-muted mt-1 text-sm">Bienvenido de nuevo</p>
            </div>

            {error && (
              <p className="border-danger/40 bg-danger/10 text-danger rounded-lg border px-3 py-2 text-sm">
                Usuario o contraseña incorrectos.
              </p>
            )}

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-muted">Usuario o email</span>
              <input
                type="text"
                name="identifier"
                required
                autoComplete="username"
                defaultValue="Sebastian"
                className="border-border bg-surface-2 focus:border-primary focus:ring-primary/20 rounded-lg border px-3.5 py-2.5 outline-none transition-all focus:ring-4"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-muted">Contraseña</span>
              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                className="border-border bg-surface-2 focus:border-primary focus:ring-primary/20 rounded-lg border px-3.5 py-2.5 outline-none transition-all focus:ring-4"
              />
            </label>

            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover mt-1 rounded-lg px-4 py-3 text-sm font-bold text-white shadow-lg transition-colors"
            >
              Entrar
            </button>

            <p className="text-muted text-center text-sm">
              ¿No tenés cuenta?{" "}
              <Link href="/registro" className="text-foreground font-semibold hover:underline">
                Crear una
              </Link>
            </p>

            <p className="text-muted border-border mt-1 border-t pt-4 text-center text-xs">
              <Link href="/buscar" className="hover:text-foreground underline">
                Explorar sin iniciar sesión
              </Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
