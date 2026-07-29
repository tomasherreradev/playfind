# PlayFinder — Riesgos técnicos

Riesgos identificados y su mitigación. Se revisa por etapa (ver
`docs/development-plan.md`).

---

## 1. Cambios de disponibilidad por país

- **Riesgo:** la disponibilidad de un título cambia con el tiempo y por región;
  un título en Netflix hoy puede no estarlo mañana.
- **Mitigación:** consultar siempre `watch/providers` con `watch_region=AR`;
  cachear con TTL medio (6 h) y revalidar; mostrar fecha/atribución JustWatch.

## 2. Falta de enlaces directos individuales

- **Riesgo:** TMDB (vía JustWatch) suele dar un enlace a una página agregadora,
  **no** un deep-link al título dentro de cada plataforma.
- **Mitigación:** estrategia de enlaces en capas:
  1. deep-link individual **verificado** (`VerifiedLink`) si existe;
  2. si no, enlace de la plataforma a su buscador con el título;
  3. como último recurso, `homeUrl` oficial de la plataforma.
     Nunca se hace scraping para obtener estos enlaces.

## 3. Diferencias entre proveedores de películas y series

- **Riesgo:** una plataforma puede ofrecer películas pero no series (o al revés),
  y los `provider_id` pueden diferir por tipo.
- **Mitigación:** modelo `Media` unificado con `mediaType`, pero disponibilidad
  consultada por tipo (`/movie/...` vs `/tv/...`). No asumir paridad.

## 4. Confusión entre Apple TV+ y Apple TV (Store)

- **Riesgo:** "Apple TV+" (suscripción) es distinto de "Apple TV" (alquiler/compra
  en la tienda). TMDB puede listar ambos como proveedores diferentes.
- **Mitigación:** mapear explícitamente solo el provider de suscripción para el
  MVP; documentar el `provider_id` real al obtenerlo de TMDB; separar flatrate de
  rent/buy en el modelo (`MediaAvailability`).

## 5. Confusión entre Prime Video y canales adicionales

- **Riesgo:** "Amazon Prime Video" (incluido en Prime) se confunde con contenido
  de alquiler/compra de Amazon y con **canales** dentro de Prime Video (add-ons
  pagos como MGM+, etc.).
- **Mitigación:** para el MVP considerar solo el flatrate de Prime Video;
  distinguir claramente flatrate vs rent/buy; no marcar como "incluido" lo que
  requiere un canal add-on.

## 6. Confusión entre plataformas principales y canales dentro de Prime Video

- **Riesgo:** algunos "proveedores" que devuelve TMDB son en realidad canales
  vendidos dentro de Prime Video, no suscripciones independientes.
- **Mitigación:** lista blanca de las 10 plataformas del MVP por `slug`; ignorar
  el resto de providers hasta decidir su tratamiento; documentar cada mapeo.

## 7. Límites y fallos de TMDB (rate limit / caídas)

- **Riesgo:** rate limiting o indisponibilidad temporal de la API.
- **Mitigación:** caché de fetch de Next + caché persistente `TmdbCache`;
  reintentos acotados; `TmdbError` tipado; degradación elegante en la UI.

## 8. Imágenes faltantes

- **Riesgo:** `poster_path`/`backdrop_path` pueden ser `null`.
- **Mitigación:** helpers de imágenes devuelven `null` y la UI muestra un
  placeholder accesible; `next/image` con `remotePatterns` restringido a
  `image.tmdb.org`.

## 9. Datos desactualizados

- **Riesgo:** el caché puede servir información vieja (disponibilidad, precios).
- **Mitigación:** TTL por tipo de dato; revalidación por `tags`; mostrar aviso de
  "la disponibilidad puede variar" y atribución a la fuente.

## 10. Caché (coherencia y datos de usuario)

- **Riesgo:** cachear por error datos específicos de un usuario en una caché
  compartida.
- **Mitigación:** solo se cachean respuestas públicas de TMDB; los datos de
  usuario se leen siempre de MySQL sin caché compartida.

## 11. Licencias y atribuciones

- **Riesgo:** incumplir los términos de TMDB/JustWatch (atribución obligatoria).
- **Mitigación:** atribución visible a TMDB en la UI; texto "no avalado por
  TMDB"; respetar términos de uso; no redistribuir el catálogo.

## 12. Riesgos de SEO

- **Riesgo:** contenido dinámico dependiente de sesión puede no indexarse bien;
  contenido duplicado; datos que cambian.
- **Mitigación:** páginas públicas por título con metadata específica y datos
  estructurados; `sitemap.ts`/`robots.ts`; separar rutas públicas de privadas.

## 13. Riesgos de exponer secretos

- **Riesgo:** filtrar `TMDB_ACCESS_TOKEN`, `AUTH_SECRET` o `DATABASE_URL` al
  cliente o en logs/errores.
- **Mitigación:**
  - TMDB solo se consume server-side (`server-only` en el cliente HTTP);
  - variables validadas y separadas (server vs `NEXT_PUBLIC_`) en `config/env.ts`
    con Proxy que impide leer variables de servidor en el cliente;
  - saneo de mensajes con `lib/redact.ts`;
  - `.env` en `.gitignore`; solo se versiona `.env.example` sin valores.

---

## Riesgos operativos adicionales

- **Node/dependencias:** versiones nuevas (p. ej. Node reciente) pueden requerir
  ajustes; se fija rango de motores y se corre CI.
- **Migraciones:** cambios de esquema deben ir por `prisma migrate` (no editar la
  DB a mano) para mantener el historial reproducible.
- **Playwright/e2e:** se incorpora más adelante; requiere entorno con navegadores.
