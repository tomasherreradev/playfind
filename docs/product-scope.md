# PlayFinder — Alcance del producto

PlayFinder ayuda a las personas en **Argentina** a descubrir en qué plataformas de
streaming pueden ver una película o serie, según las suscripciones que ya tienen.

- **Región inicial:** `AR`
- **Idioma de datos (TMDB):** `es-AR`
- **Contenido adulto:** excluido siempre.

---

## 1. Funciones del MVP

Estas son las funcionalidades objetivo de la primera versión utilizable:

| #   | Función                  | Descripción                                                             |
| --- | ------------------------ | ----------------------------------------------------------------------- |
| 1   | Selección de plataformas | El usuario elige a cuáles de las 10 plataformas está suscripto.         |
| 2   | Búsqueda por nombre      | Buscar películas y series por título.                                   |
| 3   | Exploración por género   | Navegar contenido filtrando por género.                                 |
| 4   | Portadas                 | Mostrar pósters de películas y series.                                  |
| 5   | Ficha de detalle         | Título, sinopsis, año, géneros, duración y puntuación.                  |
| 6   | Disponibilidad AR        | Ver en qué plataformas está disponible cada título en Argentina.        |
| 7   | Filtro "mis plataformas" | Mostrar únicamente contenido incluido en las plataformas del usuario.   |
| 8   | Abrir plataforma         | Botón para ir a la plataforma correspondiente (deep-link o fallback).   |
| 9   | Favoritos                | Guardar títulos como favoritos.                                         |
| 10  | Ver más tarde            | Lista de contenido para ver después.                                    |
| 11  | Autenticación            | Registro e inicio de sesión (necesario para guardar datos del usuario). |

### Plataformas del MVP (región AR)

1. Netflix
2. Amazon Prime Video
3. Disney+
4. Max
5. Paramount+
6. Apple TV+
7. MUBI
8. Crunchyroll
9. Flow
10. Mercado Play

> Los `tmdbProviderId` reales se obtendrán desde TMDB (`/watch/providers`) para AR.
> No se inventan identificadores.

---

## 2. Funciones fuera del MVP

Explícitamente **no** forman parte de la primera versión:

- Reproducción de contenido dentro de PlayFinder (nunca; no somos un player).
- Scraping de plataformas de streaming.
- Almacenar el catálogo completo de TMDB.
- Recomendaciones personalizadas por IA.
- Perfiles múltiples por cuenta.
- Soporte multi-región (solo `AR` por ahora).
- Notificaciones push / emails de novedades.
- Panel de administración de contenido.
- Pagos, suscripciones o monetización.

---

## 3. Funciones posibles para una segunda versión (v2)

- Multi-región (agregar países además de AR).
- Alertas de "llegó a tu plataforma" para títulos en "ver más tarde".
- Listas personalizadas múltiples y compartibles.
- Filtros avanzados (año, puntuación mínima, duración, idioma original).
- Ranking / tendencias por plataforma.
- PWA instalable con soporte offline básico de favoritos.
- Integración con más proveedores y canales dentro de Prime Video.
- Página pública por título optimizada para SEO ("¿Dónde ver X en Argentina?").

---

## 4. Definición de "listo" del MVP

- Un usuario puede registrarse, elegir plataformas y buscar contenido.
- Puede ver disponibilidad en AR y filtrar por sus plataformas.
- Puede abrir la ficha, ir a la plataforma, y guardar favoritos / ver más tarde.
- El token de TMDB nunca se expone al cliente.
- Tests unitarios verdes; build de producción exitoso.
