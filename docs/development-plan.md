# PlayFinder — Plan de desarrollo

Desarrollo incremental en etapas pequeñas y comprobables. Cada etapa indica
objetivo, archivos principales, resultado esperado, validaciones y dependencias.

> **Estado actual:** Etapas 0, 1 y 2 completadas.

---

## Etapa 0 — Base del proyecto ✅ (completada)

- **Objetivo:** repositorio ejecutable, documentado y con calidad configurada.
- **Archivos principales:** `package.json`, `tsconfig.json`, `next.config.mjs`,
  `eslint.config.mjs`, `.prettierrc.json`, `vitest.config.ts`,
  `prisma/schema.prisma`, `src/config/env.ts`, `src/config/platforms.ts`,
  pantalla de diagnóstico (`src/app/page.tsx`), `docker-compose.yml`, docs.
- **Resultado esperado:** `dev`, `lint`, `typecheck`, `test` y `build` funcionan;
  pantalla de diagnóstico muestra estado de DB/TMDB/Auth.
- **Validaciones:** lint + typecheck + tests + build en verde.
- **Dependencias:** ninguna.

---

## Etapa 1 — Base de datos y seed ✅ (completada)

- **Objetivo:** esquema aplicado en MySQL y plataformas sembradas.
- **Archivos:** `prisma/schema.prisma`, `prisma/seed.ts`, migraciones.
- **Resultado:** `db:migrate` crea las tablas; `db:seed` inserta las 10
  plataformas (AR) sin IDs de TMDB.
- **Validaciones:** diagnóstico marca MySQL como "Conectada".
- **Dependencias:** Etapa 0.

---

## Etapa 2 — Modelo de datos del MVP ✅ (completada)

- **Objetivo:** modelo de datos completo del MVP y capa de acceso a datos.
- **Archivos principales:** `prisma/schema.prisma` (User, Auth.js, StreamingProvider,
  ProviderAlias, UserStreamingProvider, Favorite, WatchlistItem, WatchedItem,
  ViewingActivity, ProviderDeepLink, ExternalCache + enums), `prisma/seed.ts`
  (idempotente con aliases), `src/lib/normalize.ts`, `src/config/platforms.ts`,
  `src/repositories/*`, `src/services/providers/provider-service.ts`,
  `src/app/plataformas/page.tsx`, `docs/database.md`.
- **Resultado:** migración `init_playfinder_schema` aplicada; seed idempotente
  (10 plataformas, 13 aliases); página `/plataformas` leyendo desde MySQL;
  diagnóstico con conteo real y estado de migraciones.
- **Validaciones:** tests de normalización, datos de seed y repositorio
  (mockeado); seed ejecutado dos veces sin duplicar; lint/typecheck/test/build.
- **Dependencias:** Etapas 0 y 1.

> Nota de numeración: esta "Etapa 2" (modelo de datos) consolida y expande la
> Etapa 1 original. La autenticación (abajo) sigue pendiente.

---

## Etapa 3 — Búsqueda + disponibilidad end-to-end ✅ (completada)

- **Objetivo:** experiencia central funcional: elegir plataformas, buscar y ver
  dónde mirar cada título en Argentina.
- **Integración TMDB:** `integrations/tmdb/watch-providers.ts` (lista de
  proveedores AR), `getGenres` y `searchPeople` en `TmdbMediaProvider`,
  `mapPersonSummary`.
- **Proveedores reales:** `services/providers/provider-sync.ts` matchea nuestras
  plataformas con TMDB por nombre normalizado + aliases y persiste
  `tmdbMovieProviderId`/`tmdbTvProviderId`/`logoPath`/`integrationStatus`
  (8/10 MATCHED; Apple TV+ y Flow no están en la lista AR de TMDB → UNAVAILABLE,
  sin inventar IDs). Endpoint dev: `POST /api/dev/sync-providers` (bloqueado en
  producción).
- **Selección del usuario:** por cookie httpOnly (`pf_providers`) vía server
  action `app/mis-plataformas/actions.ts` + `services/user-selection/selection.ts`
  (migrará a `user_streaming_providers` cuando exista login).
- **Disponibilidad:** `services/availability/availability-service.ts` mapea el
  flatrate de TMDB a nuestras plataformas y calcula "está en tus plataformas";
  `deep-link.ts` resuelve el enlace "Ir a la plataforma" (deep link verificado →
  web oficial).
- **Búsqueda:** `services/media/search-service.ts` (nombre, género y actor) con
  view models `SearchResultItem`.
- **UI:** `/mis-plataformas`, `/buscar` (form GET sin JS, filtros y toggle
  "solo mis plataformas", paginación), `/titulo/[type]/[id]` (sinopsis,
  disponibilidad, resaltado de tus plataformas, botones de apertura), componentes
  `MediaCard`, `PlatformBadge`, `SearchForm`, `AppHeader`; CTAs en la home.
- **Validaciones:** lint/typecheck/test (38)/build en verde; smoke test de
  búsqueda (nombre/género/actor), detalle y filtro por selección.
- **Pendiente para el próximo paso:** login/onboarding "de verdad" (migrar la
  selección a DB), favoritos y watchlist desde la UI, deep links verificados.

---

## Etapa 4 — Autenticación (Auth.js) ✅ (completada)

- **Objetivo:** registro e inicio de sesión funcionales, con la selección de
  plataformas persistida en la base para usuarios logueados.
- **Archivos:** `src/server/auth/config.ts` (proveedor Credentials + estrategia
  JWT + callbacks con `id`), `src/lib/password.ts` (bcryptjs), `schemas/auth.ts`,
  `repositories/user-repository.ts`, `app/login/*`, `app/registro/*`,
  `types/next-auth.d.ts`, `AppHeader` con estado de sesión.
- **Login:** por **usuario o email** (ej. `Sebastian` / `123456`, sembrado en la
  BD como `sebastian@playfinder.local`). Contraseñas hasheadas con bcrypt.
- **Selección en BD:** con sesión, `getSelectedSlugs`/`saveSelection` usan
  `user_streaming_providers` (transacción atómica); sin sesión, siguen por cookie.
- **Validaciones:** typecheck/lint/test (38)/build en verde; smoke test manual:
  login OK (usuario y email), contraseña incorrecta rechazada (sin sesión),
  logout, y páginas protegidas mostrando el usuario.
- **Pendiente:** middleware para rutas privadas, verificación de email,
  favoritos/watchlist desde la UI, migrar la selección de cookie → BD al loguear.

---

## Etapa 3 — Integración TMDB (lectura server-side)

- **Objetivo:** conectar la capa de integración a la UI de forma real.
- **Archivos:** `integrations/tmdb/*` (ya base), `services/media/*`,
  endpoints internos `app/api/search`, `app/api/media/[type]/[id]`.
- **Resultado esperado:** búsqueda y detalle traen datos reales de TMDB (AR,
  es-AR), con caché por `revalidate`/`tags`.
- **Validaciones:** tests de mappers (ya existen); test de contrato del provider
  con respuestas mockeadas; el token nunca aparece en el cliente.
- **Dependencias:** Etapa 0 (y 2 para features privadas).

---

## Etapa 4 — Onboarding y selección de plataformas

- **Objetivo:** el usuario elige sus plataformas y se persisten.
- **Archivos:** `features/onboarding/*`, `repositories/user-platform-repository.ts`,
  Server Actions de guardado.
- **Resultado esperado:** al primer login se pide elegir plataformas; se guardan
  en `user_platforms`.
- **Validaciones:** test de repositorio; flujo manual.
- **Dependencias:** Etapas 1, 2.

---

## Etapa 5 — Búsqueda y exploración por género

- **Objetivo:** UI de búsqueda por nombre y navegación por género.
- **Archivos:** `features/search/*`, `app/search/page.tsx`, `schemas/search.ts`.
- **Resultado esperado:** resultados con portadas; paginación; estados de carga/error.
- **Validaciones:** tests de validación de query; e2e básico (Playwright).
- **Dependencias:** Etapa 3.

---

## Etapa 6 — Ficha de detalle y disponibilidad

- **Objetivo:** ficha completa con disponibilidad en AR y botón "ir a plataforma".
- **Archivos:** `features/media-detail/*`, `app/media/[type]/[id]/page.tsx`,
  `services/availability/*`, `repositories/verified-link-repository.ts`.
- **Resultado esperado:** título, sinopsis, año, géneros, duración, puntuación,
  plataformas donde está disponible; deep-link o fallback a la web oficial.
- **Validaciones:** test de la estrategia de enlaces; manejo de "sin disponibilidad".
- **Dependencias:** Etapas 3, 4.

---

## Etapa 7 — Filtro "solo mis plataformas"

- **Objetivo:** filtrar resultados/disponibilidad por las plataformas del usuario.
- **Archivos:** `services/availability/filter.ts`, `features/search/*`.
- **Resultado esperado:** toggle que limita el contenido a lo incluido en las
  plataformas del usuario.
- **Validaciones:** tests unitarios del filtro; flujo manual.
- **Dependencias:** Etapas 4, 6.

---

## Etapa 8 — Favoritos y "ver más tarde"

- **Objetivo:** guardar y listar favoritos y "ver más tarde".
- **Archivos:** `features/favorites/*`, `features/watchlist/*`,
  `repositories/saved-item-repository.ts`, Server Actions.
- **Resultado esperado:** el usuario guarda/quita títulos; listas persistidas en
  `saved_items`.
- **Validaciones:** tests de repositorio; e2e de guardar/quitar.
- **Dependencias:** Etapas 2, 6.

---

## Etapa 9 — SEO, rendimiento y accesibilidad

- **Objetivo:** metadata dinámica, sitemap, imágenes optimizadas, a11y.
- **Archivos:** `app/sitemap.ts`, `app/robots.ts`, metadata por ruta.
- **Resultado esperado:** buenas métricas Core Web Vitals; páginas indexables.
- **Validaciones:** Lighthouse; revisión de a11y.
- **Dependencias:** Etapas 5, 6.

---

## Etapa 10 — PWA y preparación de deploy

- **Objetivo:** manifest + service worker básico; guía de deploy (Docker / Node).
- **Archivos:** `app/manifest.ts`, service worker, `Dockerfile` (app), CI.
- **Resultado esperado:** app instalable; imagen de producción reproducible.
- **Validaciones:** build de producción; smoke test del contenedor.
- **Dependencias:** todas las anteriores.
