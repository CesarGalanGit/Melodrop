# Melodrop: catálogo dinámico de iTunes

## Intención

Ampliar la variedad de canciones de cada partida y permitir buscar cualquier canción disponible en iTunes como respuesta. Las canciones no se limitarán a la pequeña lista actual. El navegador seguirá guardando el historial mínimo de IDs ya jugados y las estadísticas, pero no una copia del catálogo ni metadatos completos de canciones.

## Objetivos

- Sortear canciones nuevas a partir de búsquedas amplias de iTunes guiadas por semillas de artistas populares y épocas, en español, inglés o mixto.
- Filtrar resultados sin preview, no musicales y términos/versiones indeseadas; aceptar sólo candidatos con metadatos y audio reproducible.
- Evitar repetir canciones cuyos `trackId` ya estén en el historial persistido.
- Permitir que el autocompletado consulte cualquier título o artista de iTunes, aunque no pertenezca a las semillas del sorteo.
- Mantener estadísticas, rachas y el historial de IDs en `localStorage`; no persistir la lista de canciones ni los previews.
- Reducir fallos intermitentes del buscador mediante debounce, caché en memoria, deduplicación de peticiones y manejo explícito de límites de iTunes.

## No objetivos

- No construir cuentas, servidor propio, servicios premium ni integraciones con credenciales.
- No afirmar que iTunes ofrece un ranking histórico global: la API de búsqueda no expone ese ranking ni metadatos fiables de idioma.
- No garantizar un top exacto de canciones de todos los países hasta 2026 ni una clasificación lingüística perfecta.
- No cambiar la mecánica existente de seis intentos ni el diseño visual, aparte de ajustar textos de estado si la búsqueda necesita comunicar carga, ausencia de resultados o límite temporal.

## Restricciones y verdad del catálogo

- Fuente de previews, metadatos, sugerencias y candidatos: iTunes Search API, en frontend y sin API key.
- El resultado de iTunes depende del término y mercado; un artista bilingüe puede devolver canciones en varios idiomas. El modo de idioma se aproximará usando semillas curadas de artistas/éxitos principalmente en ese idioma y mercados de búsqueda apropiados. El modo mixto combina ambos conjuntos.
- El historial persistido contendrá IDs de pistas, no el catálogo ni archivos de audio. Los IDs ya jugados se excluirán del sorteo; el juego deberá explicar y recuperarse si una selección no devuelve candidatos nuevos.
- Sin conexión, las búsquedas arbitrarias y los previews de iTunes no son posibles. Mostrar estado y recuperación en vez de simular resultados.

## Enfoques considerados

1. **Catálogo fijo local de pistas:** rápido y determinista, pero sigue restringiendo los sorteos y las respuestas; rechazado.
2. **Semillas amplias + sorteo de resultados de iTunes (elegido):** una lista amplia de artistas y referencias de hits orienta consultas por idioma/mercado. Se mezclan los resultados elegibles no jugados y se escoge una pista al azar; las semillas no constituyen una lista cerrada de respuestas. El buscador hace consultas independientes a iTunes para cualquier título o artista. Encaja con el pedido y no necesita credenciales. Tradeoff: la popularidad es aproximada por la relevancia de búsqueda de iTunes, no un ranking comprobable.
3. **Charts globales externos + búsqueda de preview en iTunes:** permitiría una fuente de popularidad más verificable, pero introduce otra dependencia y puede requerir backend/credenciales; no se adopta en esta etapa.

## Comportamiento propuesto

### Sorteo de canciones

- Expandir y organizar las semillas por idioma, artistas y décadas/escenas, revisando ejemplos en iTunes antes de integrarlas.
- Por cada ronda, consultar una semilla de artista al azar dentro del idioma seleccionado y recuperar un lote amplio (hasta 200 resultados cuando la API lo permita). Filtrar a canciones válidas con `previewUrl` y evitar karaoke, instrumentales, remixes y otras variantes no jugables.
- Elegir al azar entre resultados elegibles del artista, dando prioridad a pistas no presentes en el historial. La semilla es un artista, no una pista fija. Si no quedan resultados nuevos, probar otras semillas con un límite para proteger el rate limit.
- El modo español/inglés usa sus respectivos grupos de semillas y mercados orientativos; mixto los combina.
- Mantener exclusión de repetidas por `trackId` guardado. No guardar datos completos de las canciones en local.
- Si una búsqueda falla, un resultado no contiene preview o todo el lote está ya jugado, probar otra semilla con límite de reintentos y mostrar una recuperación comprensible si iTunes no ofrece candidatas.

### Buscador de respuestas

- Buscar en iTunes sin restringir por el banco de semillas; permitir título o artista.
- Mantener debounce, requerir una entrada razonable antes de consultar, cancelar/ignorar respuestas obsoletas, cachear consultas normalizadas durante la sesión y compartir peticiones idénticas.
- En respuesta `429` u otro fallo, aplicar cooldown para no seguir saturando el catálogo, comunicar si es un límite temporal o falta de conexión y permitir reintentar; no convertir un fallo de red en “respuesta incorrecta”.
- Comparar por `trackId` y por título/artista normalizados para duplicados de álbumes/remasters. El preview es requisito para ser canción secreta, no para aparecer como respuesta posible en el buscador.

### Persistencia

- Conservar estadísticas y rachas existentes.
- Ampliar el historial de IDs vistos en vez de truncarlo a los últimos 80; excluirlos en nuevas partidas.
- No guardar URLs de preview, carátulas, títulos ni un catálogo entero.

## Criterios de aceptación

- Los tres modos usan semillas distintas; mixto puede sacar de ambos grupos.
- El sorteo puede elegir resultados de iTunes que no sean literalmente la canción nombrada en una semilla.
- Ningún `trackId` del historial reaparece mientras haya candidatos nuevos disponibles.
- El autocompletado devuelve temas fuera de las semillas cuando existen en iTunes.
- Escribir y borrar texto rápidamente no provoca que una respuesta vieja reemplace sugerencias recientes ni dispara peticiones repetidas para la misma consulta.
- `429`, errores de red y búsquedas sin resultados muestran estados diferenciados y recuperables.
- Estadísticas e IDs se conservan al recargar; la app no persiste metadatos completos de las canciones.
- Build, TypeScript estricto y lint pasan.

## Decisiones para implementación

- Reutilizar la arquitectura React/TypeScript/Vite y el servicio actual `src/services/itunesApi.ts`.
- Actualizar el hook de juego para seleccionar desde lotes de resultados, seguir excluyendo el historial y proteger contra cargas simultáneas/modo obsoleto.
- Actualizar el servicio y el componente de autocompletado para búsqueda remota general con control de peticiones, caché en memoria y manejo del rate limit.
- La persona usuaria aprobó el enfoque de semillas amplias en el chat; esta especificación deja explícita la limitación de popularidad/idioma de iTunes antes de implementarlo.
