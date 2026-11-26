# Melodrop: canciones reconocibles (70/30)

## Intención

Mejorar la familiaridad de las canciones sin perder variedad ni los modos de idioma. La causa actual es que la app elige uniformemente entre hasta 200 resultados de la discografía de un artista; tener un artista famoso no garantiza que el tema elegido también lo sea.

## Objetivos

- Sortear aproximadamente el 70% de las rondas desde un repertorio curado de hits históricos reconocibles por idioma.
- Sortear aproximadamente el 30% desde el Top 100 actual de Apple/iTunes para añadir éxitos recientes.
- Obtener los previews oficiales y metadatos de Apple/iTunes; evitar grabaciones oscuras de una discografía aleatoria.
- Seguir sorteando sin repetir `trackId` ya jugados; conservar estadísticas e historial local actual.
- Dejar el buscador de respuestas libre para cualquier canción que exista en iTunes.
- Mantener la app en frontend, sin credenciales ni backend.

## No objetivos

- No afirmar que existe un ranking de reproducciones de todos los tiempos accesible mediante iTunes Search.
- No guardar metadatos de las canciones, previews ni el catálogo de charts en `localStorage`.
- No sustituir el actual juego de seis intentos ni rediseñar la interfaz.

## Hechos y restricciones de fuente

- iTunes Search devuelve resultados relevantes a una consulta y previews, pero no incluye reproducciones ni una puntuación de popularidad que permita rankear éxitos históricos.
- Apple expone un feed Top Songs por mercado en `https://itunes.apple.com/{country}/rss/topsongs/limit=100/json`. Se comprobó que devuelve 100 entradas con preview de 30 segundos y `Access-Control-Allow-Origin: *`, sin API key. Es el chart actual de ese país, no un chart all-time.
- El otro feed moderno `rss.marketingtools.apple.com` no se usará desde el navegador: una respuesta desde Node no incluyó cabecera CORS, por lo que puede fallar en frontend.
- El feed Top Songs refleja popularidad por storefront; no identifica idioma con precisión. Para modo español se usarán ES/MX y para inglés US/GB como aproximación; la parte histórica se curará explícitamente por idioma.
- iTunes Search aplica rate limit aproximado. Se reutilizan las cachés en memoria y el cooldown existentes; no se debe hacer una petición por cada resultado de un lote.

## Enfoques considerados

1. **Limitar la selección a los primeros resultados de cada artista:** cambio pequeño, pero el orden de búsqueda no es un dato de popularidad verificable y todavía puede entregar deep cuts; descartado.
2. **Híbrida 70/30 (elegida por la persona usuaria):** 70% hits históricos curados por idioma + 30% pistas del Top 100 actual de Apple por mercados pertinentes. Mantiene canciones de varias épocas y añade temas del momento. La popularidad histórica se expresa como una curación editorial reconocible, no como una falsa medición de plays.
3. **Solo catálogo curado de hits:** aumenta familiaridad, pero pierde novedades y su repertorio envejece; descartado.

## Comportamiento

### Sorteo

- Español: conjunto de hits históricos en español y feeds `es`/`mx`; inglés: hits históricos en inglés y feeds `us`/`gb`; mixto: unión aleatoria de ambas ramas.
- Con probabilidad objetivo 70%, seleccionar al azar una entrada del catálogo curado de hits históricos. La entrada es una pareja título/artista y se resuelve en iTunes para obtener el preview oficial. La lista sirve como filtro de familiaridad; no es una lista diaria fija ni se guarda como datos del jugador.
- Con probabilidad objetivo 30%, escoger aleatoriamente una entrada con preview del feed Top Songs de los mercados del modo. El feed ya trae título, artista, `trackId`, artwork y `previewUrl`.
- Filtrar contenido no reproducible y karaoke, remixes, instrumentales, covers u otras versiones raras. Si el tema no existe en el storefront, no tiene preview o ya se jugó, elegir otro candidato con reintentos limitados.
- Los porcentajes son objetivos; si una fuente falla o se agota temporalmente, la otra puede actuar como fallback y el juego debe seguir siendo jugable.
- Se cachean feeds y resultados de lookup/search solo en memoria de la sesión. La persistencia local conserva estadísticas y el historial de IDs, no canciones completas.

### Búsqueda de respuestas

- Sigue consultando iTunes Search sin limitarse a la lista histórica ni a los charts.
- Conserva debounce, caché en memoria, deduplicación, estados de rate limit/red y comparación por ID o título/artista normalizados.
- Una sugerencia no necesita preview para poder ser una respuesta; el preview sí es requisito para elegir canción secreta.

## Criterios de aceptación

- La mayoría de rondas provienen de temas populares históricos concretos, no de una selección uniforme de una discografía completa.
- Aproximadamente tres de cada diez rondas pueden provenir del Top 100 actual de Apple para el idioma/mercado elegido.
- Cada pista secreta tiene un preview funcional de iTunes de 30 segundos.
- La rotación por idioma utiliza pools distintos y mixto combina los dos.
- Los IDs ya jugados no vuelven a seleccionarse mientras exista un candidato nuevo accesible.
- Si el feed actual falla, hay fallback a hits históricos; si una búsqueda/lookup no resuelve preview, se intenta otra entrada sin dejar la pantalla cargando indefinidamente.
- El buscador sigue admitiendo cualquier canción disponible en iTunes.
- No se guardan catálogos ni metadatos de canciones en `localStorage`; el historial y estadísticas sí permanecen.
- Build, TypeScript estricto y lint pasan.

## Decisiones para implementación

- Mantener React/TypeScript/Vite y modificar `src/services/itunesApi.ts`, `src/hooks/useGameState.ts` y, si hace falta, los textos de error existentes.
- Añadir pools explícitos de hits históricos título/artista, separados por idioma y con canciones representativas de distintas décadas; no depender solo de nombres de artistas.
- Consumir el feed legacy CORS-abierto de Apple para charts actuales, con caché en memoria y `previewUrl` directo.
- Actualizar el documento de diseño anterior (`2026-11-26-dynamic-itunes-catalog-design.md`) para reflejar que este refinamiento prioriza popularidad verificable por charts actuales y familiaridad editorial en los históricos.
