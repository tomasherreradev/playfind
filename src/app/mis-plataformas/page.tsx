import type { Metadata } from "next";
import Image from "next/image";
import { AppHeader } from "@/components/layout/AppHeader";
import { providerLogoUrl } from "@/integrations/tmdb/images";
import { isOnboardingCompleted } from "@/repositories/user-repository";
import { getSelectableProviders } from "@/services/providers/provider-service";
import { getSelectedSlugs } from "@/services/user-selection/selection";
import { auth } from "@/server/auth/config";
import { saveSelection } from "./actions";

export const metadata: Metadata = {
  title: "Mis plataformas",
  description: "Elegí a qué plataformas de streaming estás suscripto en Argentina.",
};

export default async function MyPlatformsPage() {
  const [providers, selected, session] = await Promise.all([
    getSelectableProviders(),
    getSelectedSlugs(),
    auth(),
  ]);
  const selectedSet = new Set(selected);

  const isFirstTime = session?.user?.id ? !(await isOnboardingCompleted(session.user.id)) : false;

  return (
    <>
      <AppHeader selectedCount={selected.length} />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          {isFirstTime && (
            <span className="bg-primary/15 text-primary ring-primary/30 mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ring-1">
              Paso 1 de 1 · Configurá tu cuenta
            </span>
          )}
          <h1 className="text-3xl font-black tracking-tight">
            {isFirstTime ? "¡Bienvenido a PlayFinder!" : "Mis plataformas"}
          </h1>
          <p className="text-muted mx-auto mt-2 max-w-lg text-sm">
            Marcá las plataformas a las que estás suscripto. Vamos a resaltar dónde{" "}
            <span className="text-foreground font-medium">sí</span> podés ver cada título.
          </p>
        </div>

        <form action={saveSelection}>
          <fieldset className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {providers.map((provider) => {
              const logo = providerLogoUrl(provider.logoPath);
              const isChecked = selectedSet.has(provider.slug);
              return (
                <label
                  key={provider.slug}
                  className="group border-border bg-surface hover:border-border-strong relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition-all has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:ring-2 has-[:checked]:ring-primary/40"
                >
                  <input
                    type="checkbox"
                    name="providers"
                    value={provider.slug}
                    defaultChecked={isChecked}
                    className="peer sr-only"
                  />
                  <span className="border-border peer-checked:border-primary peer-checked:bg-primary absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-bold text-white opacity-0 transition-opacity peer-checked:opacity-100">
                    ✓
                  </span>
                  {logo ? (
                    <Image
                      src={logo}
                      alt={provider.name}
                      width={56}
                      height={56}
                      className="rounded-xl shadow-lg"
                      unoptimized
                    />
                  ) : (
                    <span className="bg-surface-2 flex h-14 w-14 items-center justify-center rounded-xl text-lg font-bold">
                      {provider.name.charAt(0)}
                    </span>
                  )}
                  <span className="text-xs font-semibold">{provider.name}</span>
                </label>
              );
            })}
          </fieldset>

          <div className="border-border bg-background/90 sticky bottom-0 mt-8 flex flex-col items-center gap-2 border-t py-4 backdrop-blur">
            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover w-full max-w-xs rounded-lg px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors"
            >
              {isFirstTime ? "Empezar a explorar" : "Guardar cambios"}
            </button>
            <span className="text-muted-2 text-xs">
              {session?.user
                ? "Se guarda en tu cuenta."
                : "Se guarda en este dispositivo. Iniciá sesión para sincronizar."}
            </span>
          </div>
        </form>
      </main>
    </>
  );
}
