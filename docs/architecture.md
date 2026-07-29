# PlayFinder — Arquitectura

Aplicación **monolítica modular** sobre Next.js (App Router). Un único
repositorio, sin microservicios. La API de TMDB se consume **solo desde el
servidor**; el token nunca llega al navegador.

---

## 1. Diagrama textual de arquitectura

```text
┌───────────────────────────────────────────────────────────────────────┐
│                              NAVEGADOR (cliente)                        │
│   React Server/Client Components · Tailwind · (futuro) PWA             │
│   Solo recibe variables NEXT_PUBLIC_* y HTML/JSON ya procesado.        │
└───────────────▲───────────────────────────────────────────┬───────────┘
                │ HTML / RSC payload / JSON                  │ acciones
                │                                            ▼
┌───────────────┴───────────────────────────────────────────────────────┐
│                          NEXT.JS (servidor)                            │
│                                                                        │
│  app/            Rutas (páginas, layouts, route handlers, actions)    │
│  features/       Módulos por funcionalidad (UI + hooks + acciones)    │
│  components/     UI reutilizable y presentacional                     │
│      │                                                                 │
│      ▼                                                                 │
│  services/       LÓGICA DE NEGOCIO (orquesta casos de uso)            │
│      │  usa la abstracción MediaCatalogProvider (no conoce TMDB)      │
│      ├──────────────────────────────┐                                 │
│      ▼                              ▼                                  │
│  repositories/                 integrations/                          │
│  (acceso a datos, Prisma)      tmdb/ (implementa el provider)         │
│      │                              │                                  │
│      ▼                              ▼                                  │
│  server/db (Prisma Client)     fetch() con caché de Next             │
│      │                              │                                  │
│  lib/ · schemas/ · types/ · config/ (transversales)                  │
└──────┼──────────────────────────────┼────────────────────────────────┘
       │                              │
       ▼                              ▼
┌──────────────┐              ┌────────────────────┐
│ MySQL/Maria  │              │  TMDB API          │
│ (XAMPP dev)  │              │  api.themoviedb.org│
│ datos propios│              │  region=AR         │
└──────────────┘              └────────────────────┘
```

---

## 2. Capas del sistema

| Capa          | Carpeta                                 | Responsabilidad                           | Puede depender de                                             |
| ------------- | --------------------------------------- | ----------------------------------------- | ------------------------------------------------------------- |
| Presentación  | `app/`, `components/`, `features/`      | UI, rutas, layouts, acciones              | services, schemas, types, lib, config                         |
| Negocio       | `services/`                             | Casos de uso, orquestación, reglas        | repositories, integrations (vía interfaz), types, lib, config |
| Datos         | `repositories/`, `server/db`            | Acceso a MySQL vía Prisma                 | server/db, types                                              |
| Integraciones | `integrations/`                         | Consumo de APIs externas (TMDB)           | lib, config, types                                            |
| Transversal   | `lib/`, `schemas/`, `types/`, `config/` | Utilidades, validación, tipos, constantes | —                                                             |

**Regla de dependencias:** las capas superiores dependen de las inferiores,
nunca al revés. La UI **no** importa Prisma ni el cliente de TMDB directamente.

---

## 3. Dependencias (stack)

- **Next.js (App Router) + React + TypeScript estricto** — framework y tipado.
- **Tailwind CSS v4** — estilos, mobile-first, tema oscuro.
- **MySQL / MariaDB + Prisma** — persistencia de datos propios del usuario.
- **Auth.js (NextAuth v5)** — autenticación.
- **Zod** — validación de entrada y de variables de entorno.
- **TMDB API** — fuente de datos de películas/series y disponibilidad.
- **MySQL de XAMPP** — base de datos en desarrollo (Docker Compose opcional).
- **Vitest** (unit) y **Playwright** (e2e, más adelante) — tests.
- **ESLint + Prettier** — calidad y formato.

---

## 4. Flujo de datos (ejemplo: búsqueda)

```text
Usuario escribe "matrix"
  → Componente de búsqueda (features/search)
  → valida con schemas/search (Zod)
  → llama a services/media (mediaCatalog.search)
  → services usa la interfaz MediaCatalogProvider
  → integrations/tmdb realiza fetch a TMDB (server-only, token en header)
      · region=AR, language=es-AR, include_adult=false
      · caché de Next (revalidate por tipo de consulta)
  → mappers TMDB → modelo de dominio (Media)
  → services combina con preferencias del usuario (plataformas)
  → UI renderiza cards con portadas (next/image desde image.tmdb.org)
```

Para datos del usuario (favoritos, plataformas), el flujo va
`Server Action / route handler → services → repositories → Prisma → MySQL`.

---

## 5. Integración con TMDB

- Cliente único de bajo nivel en `integrations/tmdb/client.ts`, marcado
  `server-only`. Autenticación por **Read Access Token v4** en el header
  `Authorization: Bearer ...`.
- Parámetros por defecto: `region=AR`, `language=es-AR`, `include_adult=false`.
- **Capa de abstracción:** `services/media/media-provider.ts` define la interfaz
  `MediaCatalogProvider`; `integrations/tmdb/tmdb-media-provider.ts` la
  implementa. La app depende de la interfaz, no de TMDB → bajo acoplamiento.
- Mappers puros traducen la forma de TMDB al modelo `Media` del dominio.
- Atribución a TMDB visible en la UI (requisito de licencia).

---

## 6. Acceso a MySQL

- `server/db/prisma.ts` expone un **singleton** de `PrismaClient` (evita agotar
  conexiones con el hot-reload de dev).
- El acceso a datos se centraliza en `repositories/` (p. ej.
  `streaming-provider-repository.ts`, `user-streaming-provider-repository.ts`) y
  se orquesta en `services/` (p. ej. `services/providers/provider-service.ts`).
  Los componentes React **no** consultan Prisma directamente.
- Se guardan **solo datos propios**: usuarios/sesiones (Auth.js), plataformas y
  aliases, plataformas seleccionadas, favoritos, "ver más tarde", vistos,
  actividad, enlaces verificados y caché externa temporal. **No** se replica el
  catálogo de TMDB.
- Modelo de datos completo, entidades, relaciones, índices y estrategia de tests:
  ver [`docs/database.md`](database.md).

---

## 7. Autenticación

- **Auth.js (NextAuth v5)**. Configuración en `server/auth/config.ts`; route
  handler en `app/api/auth/[...nextauth]/route.ts`.
- Estado actual: esqueleto preparado (sin proveedores todavía). En etapas
  próximas se conecta el `PrismaAdapter` y los proveedores.
- `AUTH_SECRET` es obligatorio; en producción debe tener ≥ 32 caracteres
  (validado por `config/env.ts`).

---

## 8. Caché

Estrategia en capas (ver también `docs/technical-risks.md`):

1. **Caché de fetch de Next.js**: cada consulta a TMDB define `revalidate` y
   `tags` según el tipo de dato (`config/constants.ts` → `CACHE_TTL`):
   - búsqueda: 10 min · detalle: 12 h · disponibilidad: 6 h · referencia: 24 h.
2. **Revalidación por tags** para invalidar selectivamente.
3. **Caché persistente en DB** (`TmdbCache`) opcional para respuestas costosas
   o para reducir llamadas ante límites de rate de TMDB.

Nunca se cachea contenido específico del usuario en cachés compartidas.

---

## 9. Manejo de errores

- Errores de dominio tipados en `lib/errors.ts` (`AppError`, `TmdbError`,
  `NotFoundError`, `UnauthorizedError`) con `status` y `code`.
- La capa de rutas mapea estos errores a respuestas HTTP adecuadas.
- **No se silencian errores** ni se usa `@ts-ignore`.
- Los mensajes se sanean con `lib/redact.ts` para no filtrar secretos (p. ej.
  la cadena de conexión con contraseña en un error de Prisma).
- La pantalla de diagnóstico usa comprobaciones tolerantes a fallos que
  reportan el estado sin exponer secretos.
