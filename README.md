# AIRON Group — Web del grupo y portafolio de AIRON Design

Sitio web de AIRON Group (DENOCHE, Laionbeats, CapiTales, LAION y el estudio AIRON Design, antes AIRON Studio): Inicio con el grupo y sus marcas, Contacto y, adentro de AIRON Design (`/design/`), Trabajos (un carrusel por área), una página por proyecto, Murales, Herramientas y Nosotros.

## Cómo está organizado

| Archivo / carpeta | Qué es |
|---|---|
| `src/data/grupo.json` | **AIRON Group**: las cinco marcas, sus áreas, el fundamento y los textos del grupo, en español e inglés. Imágenes en `src/static/img/grupo/`. |
| `src/data/proyectos.json` | **La lista de proyectos** en español: títulos, textos, categorías, portadas e imágenes. |
| `src/data/proyectos.en.json` | **La traducción al inglés** de cada proyecto. |
| `"previa": 2` (en un proyecto) | Elige qué imagen de la galería aparece al pasar el mouse por su tarjeta (1 = la primera). |
| `src/data/tarifario-diseno.json` | **Valores del Tarifario de diseño** (118 servicios por rubro y tipo de cliente), adaptado con permiso de la Cámara de Diseñadores de Rafaela. |
| `src/data/legales.mjs` | **Textos de la página Legales** (privacidad, herramientas, derechos de autor) y **preguntas frecuentes de Herramientas**, en español e inglés. Si cambiás algo, actualizá también la fecha `ACTUALIZADO`. |
| `src/data/logos.json` | **Muro de logos** del proyecto Branding x AIRON Design: los 26 logos (archivos en `src/static/img/logos/`), con nombre, rubro, grupo para el filtro y, si lo tiene, el proyecto con su caso completo. |
| `src/data/publicidad.json` | **Marquesina de publicidad** (en cada herramienta y arriba del pie en el resto, también en el inicio): anunciantes con logo, enlace y fecha de fin. Los logos van en `src/static/img/publicidad/`. Sin anunciantes vigentes, muestra espacios de ejemplo que llevan a Contacto. |
| `kit-estetica/` | **Kit de estética** para llevar el diseño de la web a otro proyecto: tipografías, colores, componentes y movimientos, con `demo.html` y una guía para Claude Code. No se publica en la web. |
| `src/data/tarifario-murales.json` | **Valores de la calculadora de murales** (Tarifario Mural): precio por m² según tramo, tipo de cliente y diseño, más boceto, evento y asistencia. |
| `src/static/css/styles.css` | Colores, tipografías y diseño. Arriba están los colores del modo claro (`:root`) y debajo los del modo oscuro. |
| `src/static/js/main.js` | Menú de celular, botón de modo claro/oscuro, filtros, visor de imágenes, formulario y las herramientas (calculadora de murales, tarifario de diseño, letras Unicode, mayúsculas y minúsculas y convertidor a PNG). Todas funcionan en el navegador, sin servicios externos. |
| `src/static/js/tema.js` | Aplica el modo (claro u oscuro) que eligió el visitante antes de mostrar la página. |
| `src/static/js/transiciones.js` | Transiciones entre páginas. |
| `src/static/ia/` | Motor de IA (ONNX Runtime Web, MIT) y modelo U²-Netp (Apache 2.0) para "Quitar fondo con IA" en el convertidor a PNG. Se descargan solo cuando alguien activa esa opción; licencias en `LICENCIAS.txt`. |
| `src/static/site.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Nombre e íconos para cuando alguien guarda la web en la pantalla de inicio del celular. |
| `build.mjs` | Arma todas las páginas en español (`/`) e inglés (`/en/`). Los textos de menú, botones y secciones están arriba, en `TXT`. |
| `src/static/_headers` | Cabeceras de seguridad. |
| `wrangler.jsonc` | Configuración de publicación en Cloudflare. |

La carpeta `dist/` se genera sola: no se edita a mano. Las tipografías están en `src/static/fonts/` (licencia SIL Open Font License).

## Ver la web en tu computadora

Necesitás tener [Node.js](https://nodejs.org) instalado (descargalo solo desde su web oficial).

```bash
node build.mjs
node scripts/servidor-local.mjs
```

Después abrí `http://localhost:8000` en el navegador.

## Publicar en Cloudflare

La web se publica con **Cloudflare Workers** (plan gratis). La configuración está en `wrangler.jsonc`.

1. En Cloudflare: **Workers & Pages → Create → Import a repository** y elegí este repositorio.
2. Completá así:
   - **Build command:** `node build.mjs`
   - **Deploy command:** `npx wrangler deploy` (viene puesto)
3. **Deploy.** Cada vez que se actualiza el repositorio, la web se vuelve a publicar sola.

## Formulario de contacto

Desde el 2026-11-23 el formulario lo recibe la propia web (sin servicios externos): el programa `worker/index.mjs` atiende `/api/contacto` y manda el mensaje por correo con el «send_email» de Cloudflare, desde `web@aironstudio.com.ar`.

- **Las áreas** (tarjetas, desplegable y asunto del correo) están en `src/data/contacto.mjs`. Cada área tiene su dirección (`proyectos@`, `web@`, `murales@`…), creada en Cloudflare → Email Routing.
- **La casilla que recibe todo** es el secreto `DESTINO` del Worker (Cloudflare → Workers → airon-studio-web → Settings → Variables and Secrets). Tiene que ser una dirección verificada en Email Routing. No está en el código porque el repositorio es público.
- **Para probar en tu compu**: `node build.mjs && node scripts/servidor-local.mjs` y abrí http://localhost:8000/contacto/. Ahí no se manda nada: el correo armado aparece en la consola.

## Imágenes

Todas las imágenes están en la propia web, en `src/static/img/p/<proyecto>/`, en formato WebP y en varios tamaños (el número va en el nombre, por ejemplo `-1200`). Las imágenes para compartir en redes están en `src/static/img/og/`.

## Pendientes

La lista completa de tareas para retomar está en [`PENDIENTES.md`](PENDIENTES.md).
