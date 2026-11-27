# Melodrop

<p align="center">
  <img src="docs/icono.png" width="180" alt="Icono de Melodrop: una nota musical y un reproductor sobre un vinilo" />
</p>

<p align="center">
  <strong>Adivina la canción con el menor número de segundos posible.</strong>
</p>

<p align="center">
  <a href="#cómo-jugar">Cómo jugar</a> ·
  <a href="#desarrollo">Desarrollo</a> ·
  <a href="#tecnologías">Tecnologías</a>
</p>

---

Melodrop es un juego musical de navegador. Cada ronda comienza con un fragmento mínimo de audio: busca la canción por título o artista antes de que se agoten los seis intentos.

La interfaz está diseñada como una consola musical de sobremesa: alto contraste, controles táctiles y una jerarquía centrada en la escucha.

## Cómo jugar

1. Reproduce el fragmento de audio.
2. Busca una canción o artista.
3. Selecciona tu respuesta.
4. Si fallas o saltas, se desbloquean más segundos de audio.
5. Identifica la pista antes del sexto intento.

## Características

- Catálogos de actualidad urbana e históricos en español, inglés o mixtos.
- Seis segmentos de audio progresivos por ronda.
- Búsqueda de canciones mediante iTunes Search API.
- Estadísticas persistentes de partidas, victorias y rachas.
- Resultados compartibles.
- Diseño responsive, navegación por teclado y soporte para movimiento reducido.

## Desarrollo

### Requisitos

- Node.js 20 o superior
- npm

### Instalación

```bash
git clone <URL-DEL-REPOSITORIO>
cd Melodrop
npm install
npm run dev
```

Abre la dirección que muestra Vite, normalmente `http://localhost:5173`.

### Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run typecheck` | Comprueba los tipos de TypeScript. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run build` | Genera la compilación de producción. |
| `npm run preview` | Sirve localmente la compilación de producción. |

## Tecnologías

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide](https://lucide.dev/) para iconos de interfaz
- [iTunes Search API](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html) para búsqueda y previews

## Créditos y atribución

Los previews de audio, carátulas y metadatos de las canciones proceden de la iTunes Search API. Melodrop no está afiliado con Apple ni con los artistas o titulares de los contenidos mostrados.

## Licencia

Este repositorio no declara licencia. Consulta con la persona propietaria antes de reutilizar su código o recursos.
