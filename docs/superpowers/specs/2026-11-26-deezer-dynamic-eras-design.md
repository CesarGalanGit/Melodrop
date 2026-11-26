# Melodrop: Deezer dinámico por época

## Intención

Mantener un catálogo enteramente dinámico basado en playlists de Deezer, pero impedir que una playlist con relleno entregue canciones desconocidas. Las rondas deben poder separarse por idioma y época sin recurrir a una lista local fija.

## Enfoque elegido

1. Mantener una sola búsqueda amplia y filtrar solo por `rank`: sencillo, pero vuelve a mezclar épocas y géneros y permite playlists de calidad desigual; descartado.
2. Catálogo histórico local: controlaría al máximo los títulos, pero se repetiría y la persona usuaria lo rechaza.
3. **Playlists dinámicas de Deezer con familias de búsquedas y validación completa (elegido):** las búsquedas se clasifican por idioma y época. Se inspeccionan las playlists candidatas antes de añadirlas al pool y únicamente se aceptan cuando tienen suficientes canciones con popularidad real.

## Comportamiento

- Ajustes independientes de idioma: España, Inglés y Mixto; y época: Históricas, Actualidad 2025–actualidad y Todas.
- Las consultas rotan, no se eligen al azar. Mixto alterna las ramas de español/inglés y `Todas` alterna histórico/actualidad.
- Una playlist candidata debe ser pública, tener al menos 40 temas, pasar el filtro regional español y contener al menos 15 canciones de `rank >= 500000`.
- El pool contiene exclusivamente las 25 canciones con mayor `rank` que superen ese umbral. No hay fallback de canciones inferiores.
- Se priorizan playlists oficiales de Deezer y, a igualdad de oficialidad, las de más fans. Se prueban las cinco mejores hasta encontrar una que pase la inspección.
- Todo cambio de filtro invalida pool, peticiones anteriores y `sessionStorage`.

## No objetivos

- No se mantiene una lista fija de canciones.
- No se añade backend, credenciales ni se cambia la mecánica de seis intentos.
