import type { Metadata } from "next";
import Link from "next/link";
import { StatusCard } from "@/components/StatusCard";
import { APP_NAME, DEFAULT_LANGUAGE, DEFAULT_REGION } from "@/config/constants";
import {
  checkApp,
  checkAuth,
  checkDatabase,
  checkMigrations,
  checkProviders,
  checkTmdb,
} from "@/server/health";

// Pantalla interna de diagnóstico. Consulta la base en cada request, por lo que
// debe renderizarse de forma dinámica (no se prerenderiza en build).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Diagnóstico",
  robots: { index: false, follow: false },
};

const DOCS = [
  { title: "Arquitectura", path: "docs/architecture.md" },
  { title: "Base de datos", path: "docs/database.md" },
  { title: "Alcance del producto", path: "docs/product-scope.md" },
  { title: "Plan de desarrollo", path: "docs/development-plan.md" },
];

export default async function DiagnosticsPage() {
  const [app, database, providers, migrations] = await Promise.all([
    Promise.resolve(checkApp()),
    checkDatabase(),
    checkProviders(),
    checkMigrations(),
  ]);
  const tmdb = checkTmdb();
  const authentication = checkAuth();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <div className="bg-primary/15 text-primary ring-primary/30 flex h-11 w-11 items-center justify-center rounded-xl text-xl font-black ring-1">
            P
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{APP_NAME}</h1>
            <p className="text-muted text-sm">Panel interno de diagnóstico</p>
          </div>
        </div>
        <p className="text-muted mt-4 max-w-prose text-sm leading-relaxed">
          Verificación del entorno y del modelo de datos. Región{" "}
          <code className="text-foreground">{DEFAULT_REGION}</code> · idioma{" "}
          <code className="text-foreground">{DEFAULT_LANGUAGE}</code>.{" "}
          <Link href="/buscar" className="text-primary underline">
            Ir a la app
          </Link>
        </p>
      </header>

      <section aria-labelledby="estado" className="mb-8">
        <h2 id="estado" className="text-muted mb-3 text-xs font-semibold tracking-wider uppercase">
          Estado del sistema
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <StatusCard title="Aplicación" result={app} />
          <StatusCard title="MySQL" result={database} />
          <StatusCard title="Migraciones (Prisma)" result={migrations} />
          <StatusCard title="Plataformas" result={providers} />
          <StatusCard title="TMDB" result={tmdb} />
          <StatusCard title="Autenticación" result={authentication} />
        </div>
      </section>

      <section aria-labelledby="plataformas" className="mb-8">
        <h2
          id="plataformas"
          className="text-muted mb-3 text-xs font-semibold tracking-wider uppercase"
        >
          Plataformas
        </h2>
        <Link
          href="/plataformas"
          className="border-border bg-surface hover:border-primary/50 flex items-center justify-between rounded-xl border px-4 py-4 transition-colors"
        >
          <div>
            <p className="text-foreground text-sm font-medium">Ver plataformas almacenadas</p>
            <p className="text-muted text-xs">Datos leídos desde MySQL · /plataformas</p>
          </div>
          <span className="text-primary text-lg" aria-hidden>
            →
          </span>
        </Link>
      </section>

      <section aria-labelledby="docs" className="mb-8">
        <h2 id="docs" className="text-muted mb-3 text-xs font-semibold tracking-wider uppercase">
          Documentación del proyecto
        </h2>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {DOCS.map((doc) => (
            <li key={doc.path}>
              <div className="border-border bg-surface rounded-lg border px-4 py-3">
                <p className="text-foreground text-sm font-medium">{doc.title}</p>
                <p className="text-muted text-xs">{doc.path}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="border-border text-muted mt-auto border-t pt-6 text-xs">
        <p>
          Datos de películas y series provistos por{" "}
          <a
            href="https://www.themoviedb.org/"
            className="text-primary underline-offset-2 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            TMDB
          </a>
          . Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.
        </p>
      </footer>
    </main>
  );
}
