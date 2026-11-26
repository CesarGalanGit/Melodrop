# Plan: catálogo curado de cuatro modos

1. Reestructurar `src/data/songs.json` en actualidad urbana, históricas España e históricas inglés, ampliando cada lista con las reglas editoriales aprobadas.
2. Sustituir `GameMode` por cuatro modos directos y actualizar el estado, selector y etiqueta de ronda.
3. Reemplazar el servicio RSS por un selector local: cada modo usa su lista y el mixto alterna España/inglés al 50 %.
4. Adaptar la resolución de iTunes para consumir candidatas locales y conservar el filtro de previews/versiones.
5. Eliminar `src/services/songCatalog.ts` y verificar la ausencia de Apple RSS.
6. Ejecutar typecheck, lint y build.
