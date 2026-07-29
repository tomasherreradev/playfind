import type { Metadata } from "next";
import Link from "next/link";
import type { ProviderIntegrationStatus } from "@prisma/client";
import {
  getProviderListForDisplay,
  type ProviderListItem,
} from "@/services/providers/provider-service";
import { toSafeMessage } from "@/lib/redact";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Plataformas",
  description: "Plataformas de streaming almacenadas en PlayFinder (región AR).",
};

const STATUS_STYLES: Record<ProviderIntegrationStatus, string> = {
  PENDING: "bg-warning/10 text-warning ring-1 ring-warning/30",
  MATCHED: "bg-success/10 text-success ring-1 ring-success/30",
  MANUAL: "bg-primary/10 text-primary ring-1 ring-primary/30",
  UNAVAILABLE: "bg-danger/10 text-danger ring-1 ring-danger/30",
};

type LoadResult = { ok: true; providers: ProviderListItem[] } | { ok: false; error: string };

async function loadProviders(): Promise<LoadResult> {
  try {
    const providers = await getProviderListForDisplay();
    return { ok: true, providers };
  } catch (error) {
    return { ok: false, error: toSafeMessage(error) };
  }
}

function BooleanPill({ value, trueLabel }: { value: boolean; trueLabel: string }) {
  return (
    <span
      className={
        value
          ? "bg-success/10 text-success ring-success/30 rounded-full px-2 py-0.5 text-xs ring-1"
          : "bg-surface-2 text-muted ring-border rounded-full px-2 py-0.5 text-xs ring-1"
      }
    >
      {value ? trueLabel : "—"}
    </span>
  );
}

export default async function PlatformsPage() {
  const result = await loadProviders();

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-4 py-10 sm:px-6 sm:py-16">
      <header className="mb-8">
        <Link href="/" className="text-muted hover:text-foreground text-sm">
          ← Volver al diagnóstico
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Plataformas</h1>
        <p className="text-muted mt-2 text-sm">
          Plataformas almacenadas en MySQL (región AR). Datos obtenidos mediante la capa de
          servicios, no hardcodeados.
        </p>
      </header>

      {!result.ok ? (
        <div className="border-danger/40 bg-danger/10 text-danger rounded-xl border p-4 text-sm">
          <p className="font-medium">No se pudieron cargar las plataformas.</p>
          <p className="text-danger/80 mt-1">
            Verificá que MySQL esté iniciado y que las migraciones se hayan aplicado. Detalle:{" "}
            {result.error}
          </p>
        </div>
      ) : result.providers.length === 0 ? (
        <div className="border-warning/40 bg-warning/10 text-warning rounded-xl border p-4 text-sm">
          <p className="font-medium">No hay plataformas cargadas.</p>
          <p className="mt-1">
            Ejecutá <code className="text-foreground">npm run db:seed</code> para sembrar las 10
            plataformas del MVP.
          </p>
        </div>
      ) : (
        <>
          <p className="text-muted mb-4 text-sm">
            {result.providers.length} plataforma{result.providers.length === 1 ? "" : "s"} en total.
          </p>
          <ul className="grid grid-cols-1 gap-3">
            {result.providers.map((provider) => (
              <li key={provider.id} className="border-border bg-surface rounded-xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="bg-surface-2 text-muted ring-border flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ring-1">
                      {provider.displayOrder}
                    </span>
                    <div>
                      <p className="text-foreground font-medium">{provider.name}</p>
                      <p className="text-muted text-xs">{provider.slug}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[provider.integrationStatus]}`}
                  >
                    {provider.integrationStatus}
                  </span>
                </div>

                <div className="text-muted mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                  <span>
                    Aliases: <span className="text-foreground">{provider.aliasCount}</span>
                  </span>
                  <BooleanPill value={provider.isEnabled} trueLabel="Habilitada" />
                  <span className="flex items-center gap-1">
                    TMDB películas: <BooleanPill value={provider.hasTmdbMovieId} trueLabel="Sí" />
                  </span>
                  <span className="flex items-center gap-1">
                    TMDB series: <BooleanPill value={provider.hasTmdbTvId} trueLabel="Sí" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
