# Melodrop: catálogo curado de cuatro modos

## Intención

Eliminar por completo Apple Music RSS y sus canciones de actualidad no fiables para el juego. Melodrop tendrá exactamente cuatro modos de selección, todos a partir de un catálogo local grande, editable y sin claves ni dependencias externas de rankings. iTunes queda limitado a resolver el preview de 30 segundos y la carátula.

## Modos

1. **Actualidad urbana**: éxitos de 2025–actualidad que triunfan en España y Latinoamérica, sin canciones en inglés. Prioriza reguetón, urbano, trap, pop urbano y colaboraciones relevantes.
2. **Históricas España**: grandes éxitos de artistas españoles, con excepciones latinas sólo cuando sean hits internacionales masivos conocidos en España.
3. **Históricas inglés**: grandes hits internacionales en inglés de pop, rock, rap, R&B, dance, trap y urbano.
4. **Históricas mixtas**: selección equitativa entre Históricas España e Históricas inglés.

## Objetivos

- No realizar ninguna petición Apple Music RSS ni mostrar modos de actualidad internacional.
- Sustituir los controles cruzados de origen/mercado por cuatro opciones simples.
- Ampliar notablemente el catálogo local, con una cobertura fuerte de los 80, 90, 2000, 2010 y éxitos recientes históricos.
- Mantener referencias claras `{ title, artist }`, exclusión de canciones ya jugadas durante la sesión y variedad de artistas.
- Conservar las estadísticas y la resolución del preview mediante iTunes.

## Restricciones editoriales

- El grupo España debe priorizar artistas de España. Temas latinos sólo entran como excepciones de alcance internacional inequívoco, no por representar escenas regionales de nicho.
- El grupo inglés debe estar compuesto por canciones en inglés y culturalmente muy reconocibles.
- La actualidad no se infiere de un ranking remoto: será una selección local explícita marcada para 2025–actualidad, por lo que no puede colarse una canción antigua por un feed desactualizado.
- El modo mixto sólo mezcla los dos grupos históricos; no mezcla actualidad con clásicos.

## Enfoques considerados

1. **Apple RSS con filtrado por fecha:** el feed no ofrece una garantía editorial suficiente de novedad ni idioma y ya ha devuelto canciones antiguas; descartado.
2. **Otra API de tendencias:** añade dependencia, CORS y reglas variables, sin necesidad para el juego; descartado.
3. **Catálogo local curado de cuatro grupos (elegido):** permite decidir exactamente qué canciones son actuales y qué representa cada mercado. Requiere actualizar el JSON cuando cambie la actualidad, pero ofrece resultados predecibles y evita APIs de catálogo.

## Diseño técnico

- `src/data/songs.json` contendrá `currentSpainLatin`, `historicSpain` e `historicEnglish`.
- `GameMode` se sustituye por un tipo de cuatro valores que representa directamente los modos de interfaz.
- El selector de catálogo elegirá del grupo asignado; en el modo histórico mixto escogerá primero España o inglés al 50 %.
- Se elimina `songCatalog.ts` y toda referencia a Apple RSS.
- iTunes recibirá el mercado de cada referencia para continuar usando la tienda ES donde aplique, pero no decidirá qué canción puede salir.
- Si una referencia no tiene preview de iTunes o cae en el filtro de versiones, el juego prueba otra del mismo grupo.

## Criterios de aceptación

- La interfaz muestra exactamente cuatro opciones y no combina actualidad con históricas.
- Ninguna cadena de código de producción contiene endpoints o fetches de Apple Music RSS.
- Actualidad contiene sólo títulos de 2025–actualidad sin inglés.
- Históricas España e inglés son mucho más amplias y cubren los géneros y décadas acordados.
- El modo histórico mixto ofrece ambos catálogos con igual probabilidad inicial.
- Build, lint y typecheck pasan.
