# Melodrop — consola de sobremesa: diseño

## Intención

Rediseñar toda la interfaz visual de Melodrop como una consola musical física de sobremesa, inspirada en la precisión funcional de Braun y los controles compactos de Teenage Engineering. El juego debe sentirse como un instrumento para descubrir una canción, no como una landing ni como una interfaz neón genérica.

La lógica de partida, audio, búsqueda, catálogo, estados, almacenamiento local y APIs no cambian.

## Objetivos

- Unificar la pantalla principal, reproductor, búsqueda, historial, estados y diálogos bajo un único lenguaje de hardware.
- Hacer que el reproductor sea el módulo dominante y que los controles importantes se perciban táctiles.
- Combinar una fuente de interfaz monoespaciada técnica con una fuente display contundente, limitando el texto expresivo.
- Usar alto contraste para legibilidad y color únicamente como señal funcional.
- Conservar navegación por teclado, nombres accesibles, foco visible y objetivos táctiles de al menos 44 × 44 px.
- Mantener la respuesta visual ligera: transiciones breves de color/sombra y respeto por `prefers-reduced-motion`.

## No objetivos

- No cambiar reglas, textos de resultado compartido, flujos de juego ni la estructura de datos.
- No añadir dependencias, imágenes decorativas, WebGL, gradientes ambientales ni animación ornamental.
- No convertir la interfaz en una imitación literal de una marca o dispositivo existente.
- No mostrar detalles visuales típicos de producto “AI”: orbes difusos, puntos luminosos de estado, brillos permanentes, copy hero largo o un footer con frase editorial.

## Enfoques considerados

1. **Consola de sobremesa — seleccionado.** Una carcasa compacta y central, paneles modulares, botones elevados y acentos funcionales. Es el mejor equilibrio entre la inspiración industrial, juego en escritorio y uso móvil.
2. **Reproductor portátil.** Una columna estrecha y colorida, más propia de un dispositivo de bolsillo. Se descartó porque reduce el impacto del reproductor en escritorio.
3. **Braun editorial.** Una composición muy plana, en blanco y negro. Se descartó porque pierde la cualidad táctil de instrumento pedida.

## Dirección visual

### Color y material

- Fondo: carbón casi negro mate (`#171716`) para que el dispositivo destaque sin usar efectos de luz.
- Carcasa: gris cálido claro (`#E8E5DC`) con contornos oscuros de 1–2 px.
- Superficies empotradas: gris cemento (`#C8C5BC`) y negro (`#242422`).
- Texto: negro sobre superficies claras; marfil sobre superficies oscuras.
- Acento principal: amarillo de señal para reproducción, intento activo y acción principal.
- Éxito: verde controlado; error: rojo señal. El color no será el único indicador de estado.
- Sin degradados, glassmorphism, brillos, halos ni puntos de “en vivo”.

### Tipografía

- Display: `Archivo Black` (o una alternativa local de peso equivalente) para marca, grandes contadores y títulos de panel.
- Técnica: `IBM Plex Mono` para etiquetas, tiempo, métricas, navegación, botones y estados.
- Las etiquetas serán cortas, en mayúsculas con espaciado moderado; se eliminarán eslóganes y copy atmosférico.

### Geometría y tactilidad

- Esquinas moderadamente rectas (2–8 px), no cápsulas ni círculos salvo controles que lo requieran funcionalmente.
- Bordes oscuros nítidos y sombras cortas inferiores para simular una pieza elevada.
- En presión: el botón desciende 1–2 px y reduce su sombra; en foco conserva un anillo de contraste.
- Rejillas, divisores y marcas de escala sustituyen a sombras suaves y decoraciones.

## Pantallas y componentes

### Marco global y cabecera

- Sustituir el fondo con orbes, trama y footer editorial por un fondo mate y una consola centrada.
- La cabecera pasa a ser la franja superior de la consola: logotipo a la izquierda, identificación de modo/ronda al centro cuando haya espacio y tres botones de utilidad cuadrados a la derecha.
- Los botones de ayuda, estadísticas y ajustes tendrán una etiqueta accesible y una silueta de tecla física; no dependerán del hover para entenderse.
- El footer se elimina. La atribución de iTunes se reubica como una nota técnica discreta dentro de ayuda o resultado, sin frase promocional.

### Inicio de partida y reproductor

- Reemplazar el hero actual por una línea instrumental breve: identificador de modo + contador de ronda. No habrá titular de marketing ni texto en dos líneas.
- El reproductor se vuelve el módulo principal: cabecera con etiqueta de canal e intento, ventana de visualización oscura, botón play/pause amarillo elevado, lectura de tiempo monoespaciada y regla de progreso lineal.
- El visualizador conserva las barras existentes, pero usa barras cuadradas y color plano. Solo se mueve mientras suena.
- Los seis intentos se representan como seis pasos/rutas numeradas, con contraste y símbolos además del color para estado completado, actual y futuro.

### Búsqueda y salto

- La búsqueda se presenta como un campo de introducción de datos empotrado, con etiqueta técnica corta y botón de limpieza cuadrado.
- Las sugerencias se comportan como una lista de selección física: fila con índice, título y artista; foco y hover tienen contraste alto, no brillo.
- “Saltar” se presenta como una tecla secundaria con ganancia de segundos visible, situada bajo el campo sin microcopy conversacional.

### Historial de intentos

- Los seis intentos toman la forma de una lista de registros con una columna de número, duración, respuesta y símbolo de estado.
- Los estados correcto, incorrecto y saltado mantienen icono, etiqueta y color para ser distinguibles también fuera de color.
- La animación de error se reduce a un desplazamiento corto opcional y no bloqueante.

### Carga y error

- Carga: un panel instrumental que usa texto técnico breve y un indicador de progreso geométrico, sin copy personificado.
- Error: tarjeta de señal con código/etiqueta de error, descripción proporcionada por la app y acción de reintento elevada.

### Modales, ajustes y resultados

- Todos los diálogos comparten carcasa clara, borde fuerte, cabecera técnica y botón de cierre cuadrado.
- Ayuda: pasos numerados con iconos existentes, textos más directos y CTA de confirmación.
- Estadísticas: módulos numéricos de alto contraste y distribución como barras de medición con valores visibles.
- Ajustes: selector de modo como banco de botones, con estado seleccionado que imita un switch activado.
- Resultado: estado de éxito/error identificado por etiqueta breve; datos de canción, reproductor nativo y acciones dispuestos en módulos. Se eliminan el chip emocional y frases promocionales largas.

## Implementación

- Cambiar los textos de presentación y etiquetas que son puramente visuales en `src/App.tsx` y los componentes de modal; conservar los callbacks, props, roles, estados y la lógica de hooks.
- Ajustar `src/components/Header.tsx` y `src/components/AudioVisualizerPlayer.tsx` solo para añadir estructura o etiquetas semánticas necesarias para el nuevo aspecto.
- Rehacer los estilos de `src/index.css` con tokens CSS globales y reglas responsivas; no usar Tailwind en el markup existente.
- Cargar las dos familias tipográficas desde un proveedor web o usar fallbacks robustos si no estuvieran disponibles. No se añadirán paquetes.
- No modificar `src/hooks`, `src/services`, `src/types` ni datos del catálogo.

## Adaptación y accesibilidad

- Escritorio: la consola ocupa un ancho contenido y sus módulos conservan jerarquía horizontal donde sea útil.
- Móvil: la carcasa usa el ancho disponible con márgenes de 12–16 px; se apilan las acciones sin scroll horizontal.
- Contraste mínimo WCAG AA en textos y controles; el foco visible se mantiene en todas las acciones.
- Los cambios de estado se comunican mediante texto/símbolo además de color.
- `prefers-reduced-motion` desactiva la animación de barras, entradas y desplazamiento de error.

## Validación

- `npm run typecheck`
- `npm run lint`
- `npm run build`
- Revisión manual de inicio, carga, error, intento activo, búsqueda, sugerencias, salto, victoria, derrota y los tres diálogos en escritorio y móvil.
