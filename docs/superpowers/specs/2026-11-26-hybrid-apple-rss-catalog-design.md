# Melodrop: catálogo híbrido local y Apple Music RSS

## Intención

Sustituir por completo la selección de canciones basada en Last.fm por una arquitectura frontend-only, gratuita y sin claves: un catálogo histórico local curado para rondas fiables y los Top 100 públicos de Apple Music para novedades. iTunes Search seguirá resolviendo el preview de 30 segundos y la carátula de la canción elegida.

La experiencia permitirá combinar dos dimensiones:

- **Origen:** Clásicos históricos, Actualidad o Todo.
- **Mercado:** España, Internacional o Mixto.

España debe ofrecer clásicos de artistas españoles y actualidad relevante en el Top 100 de España, donde habrá música urbana y reguetón si ocupa el ranking. Internacional debe partir de hits históricos en inglés y del Top 100 de Estados Unidos. Mixto combina ambos mercados.

## Objetivos

- Añadir `src/data/songs.json`, con categorías `spain` e `international` y referencias `{ "title", "artist" }` de hits históricos reales de los 80, 90, 2000 y 2010.
- Cargar en memoria, bajo demanda y una sola vez por sesión, los RSS oficiales:
  - España: `https://rss.applemarketingtools.com/api/v2/es/music/most-played/100/songs.json`
  - Internacional: `https://rss.applemarketingtools.com/api/v2/us/music/most-played/100/songs.json`
- Extraer exclusivamente `feed.results[].name` y `feed.results[].artistName`.
- Escoger canciones sin repetir la misma combinación título/artista durante la pestaña/sesión actual.
- En el origen **Todo**, decidir el origen con una probabilidad inicial del 50 % histórico / 50 % actualidad. Si el RSS no está disponible o no quedan candidatas, usar el histórico de forma silenciosa.
- Buscar la candidata en iTunes (`media=music`, `entity=song`, `limit=5`, y `country=ES` para candidatas de España), aceptando sólo resultados con preview y descartando live, karaoke y remix.
- Mantener el buscador de respuestas de iTunes y las estadísticas existentes.

## No objetivos

- No usar Last.fm, Deezer, claves API, backend, proxy ni almacenamiento de los Top 100.
- No garantizar que el Top 100 de EE. UU. sea lingüísticamente inglés al 100 %: representa el mercado internacional actual. El catálogo histórico internacional sí estará curado en inglés.
- No persistir el historial de canciones entre recargas; "sin repetir" se aplica a la sesión viva del juego.
- No afirmar que iTunes garantiza un preview para cada referencia del catálogo; si una candidata no tiene preview válido se prueba otra.

## Enfoques considerados

1. **Sólo Apple Music RSS:** es muy pequeño de mantener, pero no proporciona el repertorio histórico ni sobrevive a CORS/red.
2. **Sólo catálogo local:** funciona sin red hasta la resolución del preview, pero exige actualizar a mano las novedades.
3. **Catálogo local + Apple Music RSS + iTunes (elegido):** el JSON asegura calidad y disponibilidad para clásicos; RSS mantiene las novedades; iTunes proporciona el audio. El coste es gestionar tres capas, compensado por fallbacks claros.

## Diseño

### Datos y servicios

- `src/data/songs.json` será un archivo versionado con:

  ```json
  {
    "spain": [{ "title": "…", "artist": "…" }],
    "international": [{ "title": "…", "artist": "…" }]
  }
  ```

- Un nuevo servicio de catálogo será responsable de leer el JSON, descargar y cachear los RSS en variables de módulo, normalizar/deduplicar sus referencias y seleccionar candidatas según los ajustes.
- Cada referencia conservará internamente su mercado (`es` / `international`) para que la búsqueda de iTunes aplique `country=ES` sólo donde corresponde.
- Un fallo de fetch, CORS o payload inválido del RSS devolverá una lista vacía, sin error visible. En ese caso el selector elegirá históricos; no se cacheará el error permanentemente para poder reintentar más adelante.

### Ajustes y selección

- Se añadirá `CatalogSource = 'historic' | 'current' | 'all'` y se conservará el mercado `GameMode = 'es' | 'en' | 'mixed'`.
- El panel de ajustes mostrará ambos grupos de opciones. Al cambiar cualquiera, se inicia una ronda nueva.
- Para `mixed`, se elige España o Internacional equitativamente antes de filtrar el origen.
- Para `all`, se decide primero histórico/actualidad al 50 %. Si esa rama no puede entregar una canción reproducible, se intenta la otra; el fallback final es siempre el histórico compatible con el mercado.
- La selección excluye por clave normalizada `título::artista` desde el comienzo. Después de resolver con iTunes, también excluye `trackId`, evitando reediciones distintas de la misma pista.
- Mientras existan alternativas, se evitarán artistas de las últimas cinco rondas; si el pool es pequeño se relaja sólo esa regla, no la de no repetición.

### iTunes y fallos

- La búsqueda de preview se limita a cinco resultados y prioriza coincidencia de artista. Las versiones live, karaoke, remix y otras variantes bloqueadas continúan excluyéndose.
- Si una referencia no devuelve un preview válido, se prueba otra candidata dentro de un número limitado de intentos.
- Sólo tras agotar candidatas/reintentos aparecerá el error actual recuperable. Un RSS inaccesible nunca será por sí solo motivo de error.

### Estado de partida

- El historial de canciones y artistas recientes pasará a estado en memoria del hook, por lo que se reinicia al recargar o abrir una nueva pestaña.
- Las estadísticas pueden mantenerse en `localStorage` sin llevar consigo el historial de canciones.
- Se elimina la inicialización, vaciado y llamadas al pool de Last.fm. `src/services/lastfmApi.ts` dejará de formar parte del flujo y se retirará si no queda ningún consumidor.

## Archivos previstos

- Añadir `src/data/songs.json`.
- Añadir un servicio para Apple Music RSS y selección del catálogo.
- Actualizar `src/types/music.ts`, `src/services/itunesApi.ts`, `src/hooks/useGameState.ts` y `src/components/SettingsFilter.tsx`.
- Retirar las importaciones y el servicio de Last.fm que queden obsoletos.

## Criterios de aceptación

- No hay referencias, variables de entorno ni llamadas de red a Last.fm o Deezer en el flujo de selección.
- Los clásicos España e Internacional salen del JSON y cubren las décadas 80, 90, 2000 y 2010.
- Actualidad España usa el RSS ES; Actualidad Internacional usa el RSS US; Mixto puede escoger ambos.
- Todo inicia cada selección con una división 50/50 entre histórico y actualidad, con fallback histórico silencioso.
- Ningún título/artista ya jugado reaparece durante la sesión mientras queden candidatas elegibles.
- Las canciones elegidas tienen preview iTunes de 30 segundos y carátula cuando iTunes los proporciona; se excluyen variantes no deseadas.
- TypeScript, lint y build pasan.
