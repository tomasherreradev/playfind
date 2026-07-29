# PlayFinder — Base de datos

Motor: **MySQL 8** (compatible con **MariaDB**, que es lo que trae XAMPP en
desarrollo). ORM: **Prisma**. Charset `utf8mb4`.

> Principio central: **no se almacena el catálogo completo de TMDB**. Solo se
> guardan datos propios del usuario, preferencias, snapshots mínimos, enlaces
> verificados y caché temporal con expiración.

---

## 1. Por qué MySQL

- Es el motor disponible en el entorno de desarrollo del proyecto (XAMPP), lo que
  simplifica la puesta en marcha (no requiere Docker).
- Cubre todas las necesidades del MVP: relaciones, restricciones únicas, índices
  compuestos, enums y columnas JSON.
- Prisma abstrae el acceso, de modo que la lógica de la app no depende de
  detalles del motor.

`schema.prisma`:

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

`DATABASE_URL` (nunca se commitea con valores reales; ver `.env.example`):

```env
DATABASE_URL="mysql://playfinder:playfinder_dev@localhost:3306/playfinder"
```

---

## 2. Diagrama textual de relaciones

```text
User 1───* Account
User 1───* Session
User 1───* UserStreamingProvider *───1 StreamingProvider
User 1───* Favorite
User 1───* WatchlistItem
User 1───* WatchedItem
User 1───* ViewingActivity *───0..1 StreamingProvider   (SetNull al borrar el proveedor)

StreamingProvider 1───* ProviderAlias
StreamingProvider 1───* ProviderDeepLink

VerificationToken   (independiente, Auth.js)
ExternalCache       (independiente, caché externa)
```

Cardinalidades clave:

- **User ↔ StreamingProvider**: N:M mediante `UserStreamingProvider` (PK compuesta).
- **StreamingProvider → ProviderAlias / ProviderDeepLink**: 1:N (cascade).
- **ViewingActivity → StreamingProvider**: N:0..1 (SetNull, no cascade).

---

## 3. Descripción de tablas

| Tabla (`@@map`)            | Descripción                                                                                                                         |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `users`                    | Usuarios. `email` único (se normaliza a minúsculas en la app). `passwordHash` opcional (permite OAuth). `countryCode` default `AR`. |
| `accounts`                 | Cuentas de proveedores de auth (Auth.js).                                                                                           |
| `sessions`                 | Sesiones (Auth.js).                                                                                                                 |
| `verification_tokens`      | Tokens de verificación (Auth.js).                                                                                                   |
| `streaming_providers`      | Plataformas de streaming. IDs de TMDB opcionales.                                                                                   |
| `provider_aliases`         | Nombres alternativos para matchear con TMDB.                                                                                        |
| `user_streaming_providers` | Plataformas seleccionadas por el usuario (N:M).                                                                                     |
| `favorites`                | Favoritos del usuario (snapshot mínimo).                                                                                            |
| `watchlist_items`          | Lista "ver más tarde".                                                                                                              |
| `watched_items`            | Contenido marcado como visto.                                                                                                       |
| `viewing_activities`       | Historial básico de acciones.                                                                                                       |
| `provider_deep_links`      | Enlaces verificados a un título dentro de una plataforma, por país.                                                                 |
| `external_cache`           | Caché temporal de respuestas externas (con expiración).                                                                             |

### Enums

- `MediaType`: `MOVIE`, `TV`.
- `ProviderIntegrationStatus`: `PENDING`, `MATCHED`, `MANUAL`, `UNAVAILABLE`.
- `ViewingAction`: `OPENED_DETAIL`, `OPENED_PROVIDER`, `MARKED_WATCHED`,
  `REMOVED_WATCHED`, `ADDED_FAVORITE`, `REMOVED_FAVORITE`, `ADDED_WATCHLIST`,
  `REMOVED_WATCHLIST`.

---

## 4. Restricciones únicas

| Tabla                      | Único                                                |
| -------------------------- | ---------------------------------------------------- |
| `users`                    | `email`                                              |
| `accounts`                 | (`provider`, `providerAccountId`)                    |
| `sessions`                 | `sessionToken`                                       |
| `verification_tokens`      | `token`, y (`identifier`, `token`)                   |
| `streaming_providers`      | `slug`                                               |
| `provider_aliases`         | (`providerId`, `normalizedAlias`)                    |
| `user_streaming_providers` | PK (`userId`, `providerId`)                          |
| `favorites`                | (`userId`, `tmdbId`, `mediaType`)                    |
| `watchlist_items`          | (`userId`, `tmdbId`, `mediaType`)                    |
| `watched_items`            | (`userId`, `tmdbId`, `mediaType`)                    |
| `provider_deep_links`      | (`tmdbId`, `mediaType`, `providerId`, `countryCode`) |
| `external_cache`           | `cacheKey`                                           |

> Nota de aliases: "Disney+" y "Disney Plus" (o "Paramount+/Paramount Plus",
> "Apple TV+/Apple TV Plus") **normalizan al mismo valor**. Como la unicidad es
> por `normalizedAlias`, se guarda **una** fila por valor normalizado, que
> igualmente matchea todas las variantes (el matching se hace sobre el nombre
> normalizado). Por eso el seed genera 10 plataformas y **13 aliases**.

---

## 5. Índices

- `streaming_providers`: `normalizedName`; (`isEnabled`, `displayOrder`).
- `provider_aliases`: `normalizedAlias`.
- `user_streaming_providers`: `providerId` (el `userId` queda cubierto por la PK).
- `favorites` / `watchlist_items`: (`userId`, `createdAt`).
- `watched_items`: (`userId`, `watchedAt`).
- `viewing_activities`: (`userId`, `createdAt`); (`tmdbId`, `mediaType`); `providerId`.
- `provider_deep_links`: (`providerId`, `countryCode`).
- `external_cache`: `expiresAt`; (`namespace`, `expiresAt`) → permite borrar caché
  vencida de forma eficiente.

### Estrategia de borrado (cascade / set null)

- `onDelete: Cascade` (seguro) en datos que carecen de sentido sin su padre:
  `accounts`, `sessions`, `user_streaming_providers`, `favorites`,
  `watchlist_items`, `watched_items`, `provider_aliases`, `provider_deep_links`,
  y `viewing_activities` respecto de `User`.
- `onDelete: SetNull` en `viewing_activities.providerId`: **borrar una plataforma
  NO borra el historial del usuario**; solo desvincula el proveedor. Decisión
  tomada para preservar la actividad histórica.

---

## 6. Comandos

```bash
npm run db:generate        # genera Prisma Client
npm run db:migrate         # crea/aplica migraciones en desarrollo (migrate dev)
npm run db:migrate:deploy  # aplica migraciones en producción (migrate deploy)
npm run db:seed            # siembra las 10 plataformas (idempotente)
npm run db:studio          # explorador visual
npm run db:reset           # DESTRUCTIVO: recrea la base (solo desarrollo)
```

Seed: configurado en `package.json` (`"prisma": { "seed": "tsx prisma/seed.ts" }`).

---

## 7. Estrategia de tests

Los tests unitarios **no tocan la base de desarrollo**:

- **Funciones puras**: `normalizeProviderName` y `buildProviderSeedData` se testean
  directamente (sin DB).
- **Repositorios**: se testean **mockeando** `@/server/db/prisma` (Vitest
  `vi.mock`), verificando los argumentos de consulta y los valores devueltos.
- **Idempotencia del seed**: se garantiza por diseño (upsert sobre claves únicas)
  y se verifica ejecutando `npm run db:seed` dos veces en el flujo de validación.

Para tests de integración futuros (que sí requieran base), la recomendación es
usar una **base de datos de test separada** (p. ej. `playfinder_test` vía una
`DATABASE_URL` de test) y nunca la base de desarrollo para operaciones
destructivas.

---

## 8. Respaldo (backup) de la base

Con las herramientas de MySQL/MariaDB (XAMPP incluye los binarios):

```bash
# Respaldo
C:\xampp\mysql\bin\mysqldump.exe -u root playfinder > backup_playfinder.sql

# Restauración
C:\xampp\mysql\bin\mysql.exe -u root playfinder < backup_playfinder.sql
```

En Linux/macOS: `mysqldump -u <user> -p playfinder > backup.sql`.

---

## 9. Advertencias

- **No** almacenar el catálogo completo de TMDB. Solo se guardan `tmdbId` +
  snapshots mínimos (título/póster) para resiliencia offline; el detalle canónico
  se obtiene de TMDB en runtime.
- **No** guardar tokens ni secretos dentro de `external_cache.payload` ni en
  ninguna otra tabla. La caché es solo para respuestas públicas no sensibles.
- **No** inventar IDs de TMDB, logos, app schemes ni deep links: los campos sin
  información verificada quedan en `null` y `integrationStatus` en `PENDING`.
