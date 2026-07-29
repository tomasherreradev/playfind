import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { BrowseSkeleton, GridSkeleton } from "@/components/media/Skeletons";
import { SearchForm } from "@/components/search/SearchForm";
import { isOnboardingCompleted } from "@/repositories/user-repository";
import { getGenresFor, type SearchMode } from "@/services/media/search-service";
import { getSelectedSlugs } from "@/services/user-selection/selection";
import { auth } from "@/server/auth/config";
import type { Genre, MediaType } from "@/types/media";
import { HomeContent } from "./_components/HomeContent";
import { SearchResults } from "./_components/SearchResults";

export const metadata: Metadata = {
  title: "Inicio",
  description: "Descubrí películas y series y en qué plataforma verlas en Argentina.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function readParam(params: SearchParams, key: string): string {
  const value = params[key];
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  // Gate de onboarding: primer ingreso -> elegir plataformas.
  const session = await auth();
  if (session?.user?.id) {
    const done = await isOnboardingCompleted(session.user.id);
    if (!done) {
      redirect("/mis-plataformas");
    }
  }

  const q = readParam(params, "q").trim();
  const formMode: "name" | "actor" = readParam(params, "mode") === "actor" ? "actor" : "name";
  const mediaType: MediaType = readParam(params, "type") === "tv" ? "tv" : "movie";
  const genreRaw = readParam(params, "genre");
  const genreId = genreRaw ? Number.parseInt(genreRaw, 10) : null;
  const pageRaw = Number.parseInt(readParam(params, "page"), 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;

  const mySlugs = await getSelectedSlugs();
  const hasSelection = mySlugs.length > 0;
  const includeAll = readParam(params, "all") === "1";
  const onlyMine = hasSelection && !includeAll;

  const effectiveMode: SearchMode | null =
    q.length > 0 ? formMode : genreId != null && !Number.isNaN(genreId) ? "genre" : null;

  let genres: Genre[] = [];
  try {
    genres = await getGenresFor(mediaType);
  } catch {
    genres = [];
  }

  // Clave para reiniciar el Suspense (y mostrar skeleton) en cada búsqueda nueva.
  const suspenseKey = `${effectiveMode ?? "home"}-${q}-${mediaType}-${genreId}-${page}-${includeAll}-${mySlugs.join(",")}`;

  return (
    <>
      <AppHeader selectedCount={mySlugs.length} />

      {/* Barra de búsqueda (instantánea) */}
      <div className="bg-background/80 border-border sticky top-[57px] z-30 border-b backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <SearchForm
            q={q}
            mode={formMode}
            mediaType={mediaType}
            genreId={genreId}
            includeAll={includeAll}
            hasSelection={hasSelection}
            genres={genres}
          />
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-6 pb-16 sm:px-6">
        {session?.user == null && mySlugs.length === 0 && (
          <div className="border-primary/40 bg-primary/10 mb-6 rounded-xl border p-4 text-sm">
            <Link href="/mis-plataformas" className="text-foreground font-semibold underline">
              Elegí tus plataformas
            </Link>{" "}
            para ver solo lo que podés mirar.
          </div>
        )}

        <Suspense
          key={suspenseKey}
          fallback={effectiveMode ? <GridSkeleton /> : <BrowseSkeleton />}
        >
          {effectiveMode ? (
            <SearchResults
              mode={effectiveMode}
              q={q}
              mediaType={mediaType}
              genreId={genreId}
              page={page}
              mySlugs={mySlugs}
              onlyMine={onlyMine}
              includeAll={includeAll}
            />
          ) : (
            <HomeContent mySlugs={mySlugs} />
          )}
        </Suspense>
      </main>
    </>
  );
}
