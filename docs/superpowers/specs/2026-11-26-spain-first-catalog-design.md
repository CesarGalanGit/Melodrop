# Melodrop: catálogo España primero y sin repeticiones

## Intención

Hacer que el modo Español represente música de España, no música en español en general; conservar solo una excepción limitada de hits urbanos latinoamericanos con alcance global. Ampliar y equilibrar el repertorio para que haya más décadas y artistas, y evitar que distintas ediciones de un mismo tema vuelvan a aparecer como canciones nuevas.

## Estado actual y causa

- `src/data/historicHits.ts` tiene unas 80 referencias para el modo Español; la mayoría de sus artistas son de Latinoamérica, aunque el modo debe representar España.
- iTunes identifica una pista mediante `trackId`; una regrabación, remaster o reedición del mismo título puede tener otro ID.
- `localStorage` excluye IDs, pero no una clave normalizada de título/artista ni artistas reproducidos recientemente.
- Los sorteos eligen un artista/pista sin equilibrar artistas ni décadas, por lo que un pool reducido tiende a repetir voces y épocas.

## Objetivos

- Español: canciones de artistas originarios de España, de varias décadas y estilos.
- Permitir una excepción explícita de éxitos globales de reggaetón/trap y urbano latino, seleccionados canción por canción; no abrir el modo a toda la música latinoamericana.
- Inglés: ampliar y distribuir el repertorio por artistas y décadas también.
- Mixto: combinar los dos catálogos aplicando las mismas reglas de elegibilidad.
- Mantener iTunes para metadatos, previews y autocompletado libre.
- Evitar repetir la misma grabación lógica aunque iTunes entregue IDs de álbum/remaster distintos.
- Conservar estadísticas y el historial local existente, migrándolo de forma compatible.

## No objetivos

- No añadir backend, credenciales ni otra API de popularidad.
- No prometer que una fuente pública puede demostrar reproducciones globales exactas de cada tema.
- No restringir el buscador de respuestas al repertorio posible; seguirá buscando cualquier canción en iTunes.
- No retirar el modo de éxitos actuales de Apple; en Español se filtrará para adecuarlo al mercado de España y a las excepciones aprobadas.

## Fuentes y reglas editoriales

- Las listas históricas se mantienen como datos versionados en el proyecto: hits españoles de varias épocas, escogidos a partir de charts/compilaciones históricas conocidas y resueltos en iTunes por título y artista para obtener el preview.
- El Top Songs de Apple para storefront `es` sigue siendo la fuente de actualidad. Sus entradas solo son elegibles si el artista figura en la lista de artistas de España o en la allowlist de urbano latino global.
- Las excepciones latinoamericanas no se infieren solo por género o nacionalidad: una lista explícita de canciones/artistas evita admitir automáticamente cualquier artista de reggaetón/trap.
- En el modo mixto, las fuentes inglesas siguen usando mercados US/GB; la parte española mantiene el filtro Spain-first.
- No se usa ListenBrainz en esta iteración: su Top 1.000 all-time mide reproducciones aportadas por su comunidad, no un censo global, y sus normas de User-Agent/rate limit no encajan tan bien en la arquitectura sin backend ya aprobada.

## Enfoques considerados

1. **ListenBrainz + iTunes:** daría una fuente de canciones ordenada por reproducciones registradas, pero refleja una comunidad autoseleccionada, limita el sitewide all-time a 1.000 recordings y exige un User-Agent identificable y una llamada por segundo. Para cumplir sus normas desde producción se recomendaría un proxy/backend, fuera de la arquitectura elegida.
2. **Charts de España empaquetados:** refleja mejor el mercado español, pero el archivo oficial encontrado se distribuye como descargas, no como una API general; requiere mantener/actualizar datos empaquetados y no resuelve por sí solo todos los clásicos anteriores.
3. **Ampliar el catálogo curado actual + reglas de elegibilidad y dedupe (elegido):** mantiene la app frontend-only, el buscador de iTunes y su preview directo; permite controlar el origen de artistas y las excepciones globales. Tradeoff: la parte histórica se mantiene editorialmente, no se actualiza sola como una API de popularidad.

## Comportamiento propuesto

### Selección y variedad

- Expandir el catálogo de éxitos históricos de España en pop, rock, balada, indie y otras escenas, desde los clásicos hasta 2026; ampliar también las listas inglesas para repartir sus décadas y artistas.
- Dividir las referencias por artista y década. Seleccionar primero una década con canciones disponibles, luego un artista elegible y después una canción de ese artista; así una discografía con muchas entradas no obtiene más peso automáticamente.
- Evitar artistas de las últimas cinco rondas si existen alternativas; si no hay candidatos suficientes, relajar esa restricción sin permitir una pista ya jugada.
- Mantener el sorteo aproximado histórico/actual existente. Para Español, filtrar el chart de Apple `es` a artistas elegibles. Si el filtro deja el chart sin opciones, usar hits históricos de España.

### Identidad de canción e historial

- Mantener `seenTrackIds` para igualdad exacta de Apple.
- Añadir `seenSongKeys` con `normalize(título) + normalize(artista principal)` para identificar una canción entre álbumes, remasters y reediciones.
- Añadir `recentArtistKeys` para la regla de variedad de cinco rondas.
- Migrar desde los datos existentes de `localStorage` conservando estadísticas e IDs; nuevos campos comienzan vacíos si no existían.
- No guardar previews ni un catálogo entero en localStorage.

### Elegibilidad por modo

- Español: artistas de España + allowlist de canciones urbanas latinoamericanas globales.
- Inglés: hits en inglés de las listas históricas/mercados US y GB.
- Mixto: unir ambos pools, no saltarse los filtros de origen de cada uno.
- Los charts por país son un indicador de mercado, no una prueba del idioma/origen. La allowlist explícita decide las excepciones.

## Criterios de aceptación

- En modo Español no salen canciones de artistas latinoamericanos ajenos a la allowlist global urbana.
- Se pueden sortear numerosos temas de España y de más de cinco décadas, sin que la frecuencia de un cantante dependa del número de canciones que tenga en el catálogo.
- Una canción ya jugada no reaparece con otro `trackId` si coincide la clave normalizada de título/artista.
- El mismo artista no vuelve a salir dentro de las últimas cinco rondas mientras haya artistas alternativos elegibles.
- El Top Songs español actual respeta las mismas reglas y usa el pool histórico como fallback.
- Se conservan las estadísticas y el historial existente al actualizar Melodrop.
- La búsqueda de respuestas continúa aceptando temas fuera del catálogo del sorteo.
- `npm run typecheck`, `npm run lint` y `npm run build` pasan.

## Decisiones para implementación

- Modificar `src/data/historicHits.ts`, `src/services/itunesApi.ts`, `src/hooks/useGameState.ts` y el modelo `StoredGameData`.
- Mantener el ratio actual de fuentes como valor objetivo, pero documentar que el fallback histórico puede cambiarlo si el chart filtrado queda vacío.
- Tratar como decisión editorial del implementador el tamaño de las listas y cada entrada concreta; mantener separados artistas de España y excepciones urbanas latinoamericanas para que sea fácil revisarlas.
