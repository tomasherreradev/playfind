# PlayFinder

Descubrí en qué plataformas de streaming podés ver tus **películas y series**
favoritas en **Argentina**, según las suscripciones que ya tenés.

> Estado: **Etapa 3 — búsqueda + disponibilidad funcional**. Ya podés elegir tus
> plataformas, buscar por nombre/género/actor y ver en cuáles de tus plataformas
> está cada título en Argentina, con botón para ir a la plataforma. El login
> "de verdad" (sincronizar la selección) y los favoritos llegan en el próximo
> paso (ver [`docs/development-plan.md`](docs/development-plan.md)).

## Stack

Next.js (App Router) · React · TypeScript (estricto) · Tailwind CSS v4 ·
MySQL / MariaDB (XAMPP) · Prisma · Auth.js · Zod · TMDB API · Vitest ·
ESLint · Prettier. (Docker Compose queda como alternativa opcional a XAMPP.)

## Documentación

- [Arquitectura](docs/architecture.md)
- [Base de datos](docs/database.md)
- [Alcance del producto](docs/product-scope.md)
- [Plan de desarrollo](docs/development-plan.md)
- [Riesgos técnicos](docs/technical-risks.md)

Páginas de la app: `/buscar` (buscador), `/mis-plataformas` (selección de
suscripciones), `/titulo/[type]/[id]` (ficha con disponibilidad). Páginas de
desarrollo: `/` (diagnóstico) y `/plataformas` (plataformas en MySQL).

### Sincronizar los IDs de proveedores con TMDB (una vez)

Tras el seed, poblá los IDs reales de proveedores de TMDB (región AR) con el
dev server levantado:

```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/dev/sync-providers" -Method POST -UseBasicParsing
```

Matchea por nombre normalizado + aliases y persiste `tmdbMovieProviderId` /
`tmdbTvProviderId` / `logoPath`. No inventa IDs: lo que TMDB no lista para AR
queda como `UNAVAILABLE`. El endpoint está deshabilitado en producción.

---

## 1. Requisitos

- **Node.js** ≥ 20 (recomendado LTS).
- **npm** ≥ 10.
- **MySQL / MariaDB** en desarrollo. Lo más simple: **XAMPP** con MySQL
  (usuario `root` sin contraseña, puerto `3306`).
  - Alternativa: levantar MySQL con Docker (`docker compose up -d`).
- Una cuenta en [TMDB](https://www.themoviedb.org/) para obtener el
  **Read Access Token (v4)**.

## 2. Instalación de dependencias

```bash
npm install
```

> El hook `postinstall` ejecuta `prisma generate` automáticamente.

## 3. Creación del `.env`

Copiá el ejemplo y completá los valores:

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS:**

```bash
cp .env.example .env
```

Variables:

| Variable              | Descripción                                                                |
| --------------------- | -------------------------------------------------------------------------- |
| `DATABASE_URL`        | Cadena de conexión a MySQL (ej. `mysql://root@localhost:3306/playfinder`). |
| `AUTH_SECRET`         | Secreto de Auth.js. Generalo con `npx auth secret` (≥ 32 en prod).         |
| `AUTH_TRUST_HOST`     | `true` en desarrollo / detrás de proxy.                                    |
| `TMDB_ACCESS_TOKEN`   | Read Access Token v4 de TMDB (solo servidor).                              |
| `NEXT_PUBLIC_APP_URL` | URL pública de la app (ej. `http://localhost:3000`).                       |

> **Nunca** commitees tu `.env`. Solo se versiona `.env.example` sin secretos.

## 4. Inicio de MySQL

**Opción A — XAMPP (recomendada):** abrí el _XAMPP Control Panel_ y arrancá
**MySQL**. Luego creá la base de datos (usuario `root`, sin contraseña):

```bash
# Windows (XAMPP)
C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS playfinder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

**Opción B — Docker (alternativa):**

```bash
docker compose up -d      # levanta MySQL 8.4 (root sin contraseña)
docker compose ps         # ver estado / health check
docker compose down       # detener (conserva datos)
docker compose down -v    # detener y borrar datos
```

## 5. Migraciones

Aplicá el esquema y generá el cliente:

```bash
npm run db:migrate     # crea/actualiza las tablas (Prisma migrate dev)
npm run db:seed        # inserta las 10 plataformas del MVP (región AR)
```

Explorar la base con Prisma Studio:

```bash
npm run db:studio
```

## 6. Ejecución local

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000). Verás la **pantalla de
diagnóstico** con el estado de la app, PostgreSQL, TMDB y autenticación.

## 7. Tests

```bash
npm run test           # una corrida
npm run test:watch     # modo watch
```

## 8. Build de producción

```bash
npm run build
npm run start
```

## Scripts disponibles

| Script                      | Acción                                  |
| --------------------------- | --------------------------------------- |
| `npm run dev`               | Servidor de desarrollo.                 |
| `npm run build`             | Build de producción.                    |
| `npm run start`             | Sirve el build de producción.           |
| `npm run lint`              | ESLint.                                 |
| `npm run typecheck`         | `tsc --noEmit`.                         |
| `npm run test`              | Vitest (unit).                          |
| `npm run test:watch`        | Vitest en watch.                        |
| `npm run format`            | Prettier (escribe).                     |
| `npm run format:check`      | Prettier (solo verifica).               |
| `npm run db:generate`       | Genera Prisma Client.                   |
| `npm run db:migrate`        | Migraciones de desarrollo.              |
| `npm run db:migrate:deploy` | Migraciones en producción.              |
| `npm run db:seed`           | Seed idempotente de plataformas.        |
| `npm run db:studio`         | Prisma Studio.                          |
| `npm run db:reset`          | Destructivo: recrea la base (solo dev). |

---

## 9. Solución de errores frecuentes

**"Configuración de entorno inválida"**
Falta o es inválida una variable en `.env`. El mensaje indica cuál (sin mostrar
secretos). Revisá `.env` contra `.env.example`.

**MySQL: "Sin conexión" en el diagnóstico**

- ¿Está MySQL iniciado en XAMPP (o el contenedor: `docker compose ps`)?
- ¿Coincide `DATABASE_URL` con host/puerto/credenciales? Con XAMPP suele ser
  `mysql://root@localhost:3306/playfinder`.
- ¿Existe la base `playfinder`? Creala con el comando de la sección 4.
- Si el puerto 3306 está ocupado, ajustá el puerto en `DATABASE_URL`.

**`prisma generate` falla con EPERM en Windows**
Suele pasar si el server de dev tiene bloqueado el motor de Prisma. Frená
`npm run dev` y volvé a correr `npm run db:generate`.

**`@prisma/client` no encontrado**
Corré `npm run db:generate`. Verificá que exista `prisma/schema.prisma`.

**Error P1001 (no se puede alcanzar la base)**
MySQL no está iniciado o el host/puerto no coinciden. Iniciá MySQL y reintentá.

**El token de TMDB no funciona (401)**
Usá el **Read Access Token v4** (no la API key v3). Va como `Bearer` en el header;
nunca se expone al navegador.

**No querés/ podés usar Docker**
No hace falta: usá el MySQL de XAMPP y ajustá `DATABASE_URL`. Todo lo demás
(lint, typecheck, test, build) funciona sin Docker.

**Windows: scripts que no corren**
Usá PowerShell. Para variables por comando, preferí definirlas en `.env` en lugar
de exportarlas en la terminal.

---

## Licencia y atribución

Este producto usa la API de **TMDB** pero **no está avalado ni certificado por
TMDB**. Los datos de disponibilidad provienen de TMDB/JustWatch.
