import type { Genre, MediaType } from "@/types/media";

interface SearchFormProps {
  q: string;
  mode: "name" | "actor";
  mediaType: MediaType;
  genreId: number | null;
  includeAll: boolean;
  hasSelection: boolean;
  genres: Genre[];
}

const pill =
  "cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground peer-checked:bg-primary peer-checked:text-white peer-checked:shadow";

/** Barra de búsqueda moderna (method=GET, sin JS): input + controles tipo píldora. */
export function SearchForm({
  q,
  mode,
  mediaType,
  genreId,
  includeAll,
  hasSelection,
  genres,
}: SearchFormProps) {
  return (
    <form action="/buscar" method="get" className="flex flex-col gap-3">
      <div className="relative">
        <svg
          className="text-muted pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscá una película, serie o actor…"
          autoComplete="off"
          className="border-border bg-surface-2/60 focus:border-primary focus:ring-primary/20 w-full rounded-full border py-3.5 pr-28 pl-12 text-base outline-none transition-all focus:ring-4"
        />
        <button
          type="submit"
          className="bg-primary hover:bg-primary-hover absolute top-1/2 right-2 -translate-y-1/2 rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors"
        >
          Buscar
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Tipo */}
        <div className="border-border bg-surface-2/60 inline-flex rounded-full border p-0.5">
          <label>
            <input
              type="radio"
              name="type"
              value="movie"
              defaultChecked={mediaType === "movie"}
              className="peer sr-only"
            />
            <span className={pill}>Películas</span>
          </label>
          <label>
            <input
              type="radio"
              name="type"
              value="tv"
              defaultChecked={mediaType === "tv"}
              className="peer sr-only"
            />
            <span className={pill}>Series</span>
          </label>
        </div>

        {/* Modo */}
        <div className="border-border bg-surface-2/60 inline-flex rounded-full border p-0.5">
          <label>
            <input
              type="radio"
              name="mode"
              value="name"
              defaultChecked={mode === "name"}
              className="peer sr-only"
            />
            <span className={pill}>Nombre</span>
          </label>
          <label>
            <input
              type="radio"
              name="mode"
              value="actor"
              defaultChecked={mode === "actor"}
              className="peer sr-only"
            />
            <span className={pill}>Actor</span>
          </label>
        </div>

        {/* Género */}
        <div className="relative">
          <select
            name="genre"
            defaultValue={genreId ?? ""}
            className="border-border bg-surface-2/60 focus:border-primary text-foreground appearance-none rounded-full border py-1.5 pr-8 pl-3.5 text-sm outline-none"
          >
            <option value="">Todos los géneros</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
          <svg
            className="text-muted pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {hasSelection && (
          <label className="border-border bg-surface-2/60 hover:border-primary/50 ml-auto inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/15">
            <input
              type="checkbox"
              name="all"
              value="1"
              defaultChecked={includeAll}
              className="accent-primary h-4 w-4"
            />
            Incluir todas las plataformas
          </label>
        )}
      </div>
    </form>
  );
}
