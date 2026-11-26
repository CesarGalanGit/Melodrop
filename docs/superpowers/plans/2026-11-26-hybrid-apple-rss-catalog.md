# Plan de implementación: catálogo híbrido Apple RSS

> Diseño aprobado: `docs/superpowers/specs/2026-11-26-hybrid-apple-rss-catalog-design.md`

## 1. Definir el modelo de catálogo

- Actualizar `src/types/music.ts`:
  - conservar `GameMode` para mercado (`es`, `en`, `mixed`);
  - añadir `CatalogSource` (`historic`, `current`, `all`);
  - añadir una referencia mínima de catálogo con título, artista y mercado;
  - separar el almacenamiento de estadísticas del historial de canciones, que será sólo de memoria.
- Mantener `Song` como resultado ya resuelto por iTunes, sin acoplarlo al origen.

## 2. Crear el catálogo histórico

- Añadir `src/data/songs.json`.
- Incluir dos arrays, `spain` e `international`, con hits reconocibles y reales de los años 80, 90, 2000 y 2010.
- Para España, priorizar artistas españoles e incluir éxitos urbanos contemporáneos de alcance masivo cuando corresponda.
- Para internacional, usar canciones históricas en inglés de alta notoriedad.

## 3. Implementar Apple Music RSS y selección

- Crear `src/services/songCatalog.ts`.
- Importar el JSON y exponer una función de selección que reciba mercado, origen, canciones vistas y artistas recientes.
- Descargar los feeds ES y US bajo demanda, parsear `feed.results` y cachear los resultados válidos en variables de módulo.
- Compartir peticiones concurrentes para cada feed.
- Tratar errores de red, CORS y respuestas inválidas como una lista de actualidad vacía; nunca propagar ese error al juego.
- Para `mixed`, escoger mercado aleatoriamente; para `all`, escoger origen al 50 % y aplicar la otra rama como fallback.
- Excluir claves normalizadas ya jugadas y, de ser posible, artistas recientes; devolver un lote aleatorizado de candidatas para que iTunes pueda resolverlas.

## 4. Usar iTunes exclusivamente para resolver previews

- Simplificar `src/services/itunesApi.ts` eliminando el acoplamiento a `lastfmApi`.
- Conservar la caché, deduplicación de peticiones, control de rate limit, búsqueda de respuestas y filtros de variantes.
- Exponer una función para resolver una referencia del catálogo por título/artista, con `country=ES` sólo para referencias de España.
- Probar hasta un límite de candidatas del lote recibido, descartando resultados sin preview, no coincidentes, bloqueados o con `trackId` visto.

## 5. Migrar el estado del juego

- Actualizar `src/hooks/useGameState.ts` para mantener `seenTrackIds`, `seenSongKeys` y `recentArtistKeys` en estado de React, sin restaurarlos ni guardarlos.
- Mantener sólo las estadísticas en `localStorage`.
- Añadir estado y acción para `CatalogSource`.
- Al cambiar mercado u origen, cargar una ronda nueva sin vaciar ninguna caché RSS necesaria.
- Quitar toda llamada a `clearPoolAndCache` y toda importación de Last.fm.

## 6. Actualizar el selector y retirar Last.fm

- Actualizar `src/components/SettingsFilter.tsx` para mostrar controles de origen y mercado, conservando los textos en español.
- Ajustar textos de apoyo si es necesario para explicar clásicos/actualidad/todo.
- Eliminar `src/services/lastfmApi.ts` una vez que no tenga importadores.
- Buscar referencias a `VITE_LASTFM_API_KEY`, Last.fm y Deezer y retirarlas del código/documentación de ejecución cuando proceda.

## 7. Validar

- Ejecutar `npm run typecheck`, `npm run lint` y `npm run build`.
- Confirmar con búsquedas estáticas que el flujo no importa Last.fm/Deezer.
- Verificar que un fallo de RSS deja disponibles canciones históricas y que la selección respeta las claves vistas en memoria.
