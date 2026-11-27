# Plan de implementación: consola de sobremesa Melodrop

## Alcance

Aplicar el diseño aprobado de consola de sobremesa a toda la capa visual sin modificar hooks, servicios, tipos, catálogo, reglas ni flujos de interacción.

## Pasos

1. **Base de interfaz**
   - Reemplazar los tokens globales y las capas ambientales en `src/index.css`.
   - Declarar color, tipografía, borde, sombra y geometría de consola como propiedades CSS reutilizables.
   - Cargar las fuentes display y monoespaciada, con fallbacks.

2. **Estructura visible**
   - Ajustar `src/App.tsx` para eliminar la introducción y footer promocionales.
   - Añadir una carcasa y etiquetas instrumentales que no alteren las llamadas de juego/audio existentes.
   - Ajustar `src/components/Header.tsx` y `src/components/AudioVisualizerPlayer.tsx` para soportar su jerarquía de panel físico.

3. **Controles de juego**
   - Reestilizar el reproductor, búsqueda, sugerencias, salto e historial desde `src/index.css`.
   - Mantener todos los `aria-*`, roles y handlers.
   - Usar icono/símbolo además de color para los estados.

4. **Estados y diálogos**
   - Reestilizar carga y error.
   - Simplificar el copy puramente decorativo de `HowToPlayModal`, `StatsModal`, `SettingsFilter` y `ResultModal`.
   - Mantener estructura de datos, acciones, API de compartir y reproductor de resultado.

5. **Respuesta y acabado**
   - Implementar adaptaciones de 520 px y de teclado/foco.
   - Mantener una variante reducida para `prefers-reduced-motion`.

6. **Verificación**
   - Ejecutar `npm run typecheck`, `npm run lint` y `npm run build`.
   - Corregir solo los problemas producidos por el rediseño.
   - Revisar el diff para confirmar que no se cambiaron archivos de lógica ni los cambios de usuario preexistentes.
