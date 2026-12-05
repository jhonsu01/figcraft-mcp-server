<p align="center"><img src="icon.png" width="120" alt="Icono de FigCraft Bridge"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <b>Español</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deja que Claude diseñe interfaces con el <b>FigCraft</b> instalado en tu equipo — <b>Windows, macOS y Linux</b>:<br>
  pantallas, páginas web y componentes con diseño automático, una revisión de diseño con correcciones, y PNG, JPG, SVG, PDF y WEBP de cada marco.
</p>

---

## Por qué

[FigCraft](https://github.com/storytold/figcraft) es una herramienta de diseño de interfaces de código abierto al estilo de Figma, con una CLI sin interfaz (`figcraft-cli`), cada acción del menú como comando y un modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) la convierte en **herramientas de archivo de entrada / archivo de salida** para Claude, para que puedas pedir cosas como:

> *"Diseña una pantalla móvil de inicio de sesión con un componente de botón y expórtala en PNG y SVG."*
> *"Cambia el título de este diseño a 'Hola' y pon el fondo color crema."*
> *"Revisa este diseño y corrige el espaciado, los radios y el contraste."*
> *"Exporta cada marco de este archivo .fig como PNG a 2x."*

Hermano de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) y [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Paquete de FigCraft que instalar | Dónde lo encuentra el servidor (sin configurar nada) | Estado |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI o zip portable | `C:\Program Files\FigCraft`, `C:\Program Files\ArtCraft\FigCraft`, `%LOCALAPPDATA%\Programs\FigCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` o `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/figcraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sin interfaz) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (la app) **más** `figcraft-cli-<versión>-macos-universal.zip` | `/Applications/FigCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Soportado, aún sin probar en un Mac |

Todas las descargas: [versiones de FigCraft](https://github.com/storytold/figcraft/releases) (también hay un tar.gz para FreeBSD; apunta `FIGCRAFT_DIR` a él). En cualquier otra ubicación: define `FIGCRAFT_DIR` (carpeta, raíz del `.tar.gz` o `FigCraft.app`) o `FIGCRAFT_CLI`.

- **macOS:** el DMG solo contiene la app. Descomprime el zip aparte de `figcraft-cli` y mueve `figcraft-cli` a `/usr/local/bin` (o apunta `FIGCRAFT_CLI` a él). La primera ejecución comprueba en línea la notarización de Apple.
- **Linux:** la AppImage y el Flatpak solo contienen la app, no `figcraft-cli`; usa el deb, el rpm o el tar.gz. Para una app AppImage, define `FIGCRAFT_APP` para que `open_in_figcraft` pueda abrirla. En un servidor sin GPU, la configuración verificada usó `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Cómo funciona

| Parte | Qué es |
| --- | --- |
| **Motor de FigCraft** (`figcraft-cli mcp --headless`) | El propio motor de FigCraft: capas, diseño automático, componentes e instancias, la revisión de diseño y los exportadores PNG / SVG / PDF. Se inicia nuevo en cada trabajo, confinado a una carpeta temporal privada, y nunca toca la app de FigCraft. |
| **Servidor MCP** (Node.js) | 10 herramientas de alto nivel. Construye un diseño a partir de un árbol de capas, coloca copias de componentes con su propio texto, guarda un archivo por marco principal, revisa el resultado y devuelve una imagen de la página. |

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| `create_design` | Un diseño a partir de un árbol de capas: marcos con diseño automático, texto, formas, vectores, componentes y copias con su propio texto; se guarda como .figcraft y PNG / JPG / SVG / PDF / WEBP por marco, con la puntuación de la revisión |
| `edit_design` | Cambia un diseño por nombre de capa: propiedades, textos, buscar y reemplazar, capas o copias nuevas, borrar o renombrar; se guarda como copia |
| `export_design` | Diseños (también .fig, .sketch, .penpot, .svg) → PNG, JPG, SVG, PDF, WEBP por marco, o .figcraft editable |
| `review_design` | Hallazgos de espaciado, radios, tipografía, color, contraste y nombres con una puntuación sobre 100; correcciones automáticas opcionales |
| `get_design_info` | Páginas, marcos, el árbol de capas, componentes con sus copias, estilos, variables y fuentes |
| `render_design` | Imágenes de una página o de marcos concretos |
| `list_figcraft_catalog` | Comandos del motor, tipos de capa, propiedades y formatos |
| `run_figcraft_commands` | Cualquier comando del motor más `create_node`, `set_properties`, `export`, `screenshot`... en una sesión (referencias `$steps[N].campo`), y luego guardar |
| `open_in_figcraft` | Abre diseños en la app de FigCraft |
| `get_figcraft_status` | Plataforma, instalación, versión y comandos |

| | |
| --- | --- |
| **Lee** | .figcraft, JSON de FigCraft / REST, .fig, .sketch, .penpot (lo mejor posible), .svg, imágenes |
| **Escribe** | .figcraft, PNG, JPG, SVG, PDF, WEBP |

Las coordenadas son unidades de diseño (1 unidad = 1 px al 100 %), x a la derecha e y hacia abajo, relativas al marco padre. Los colores son `"#RRGGBB"`.

## Ejemplo

```json
{
  "name": "Sign in",
  "nodes": [
    { "type": "component", "name": "Button", "x": 480, "width": 200, "height": 48,
      "props": { "fills": ["#4F46E5"], "cornerRadius": 12, "layout": "horizontal", "mainAlign": "center", "crossAlign": "center" },
      "children": [{ "type": "text", "name": "Label", "text": "Button", "props": { "fontSize": 16, "fontWeight": 600, "fills": ["#FFFFFF"] } }] },
    { "type": "frame", "name": "Login", "width": 390, "height": 844,
      "props": { "fills": ["#FFFFFF"], "layout": "vertical", "gap": 16, "padding": 32 },
      "children": [
        { "type": "text", "name": "Title", "text": "Welcome back", "props": { "fontSize": 32, "fontWeight": 600 } },
        { "type": "rectangle", "name": "Email", "height": 48, "props": { "fills": ["#F3F4F6"], "cornerRadius": 12, "sizingH": "fill" } }
      ] }
  ],
  "instances": [{ "component": "Button", "parent": "Login", "text": { "Label": "Sign in" }, "props": { "sizingH": "fill" } }],
  "formats": ["figcraft", "png", "svg"],
  "output_dir": "C:\\Designs"
}
```

## Requisitos

- **FigCraft** con `figcraft-cli` (probado con **0.19.0**); ver [Plataformas](#plataformas)
- Node.js ≥ 20 (incluido en Claude Desktop para instalaciones `.mcpb`)

## Instalación

### Claude Desktop (recomendado, todas las plataformas)

1. Descarga `figcraft-mcp-server.mcpb` de la [última versión](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. Haz doble clic (o arrástralo a Claude Desktop → *Configuración → Extensiones*) y pulsa **Instalar**.
3. Opcional: si FigCraft no está en una ubicación estándar, indica su carpeta o la ruta de `figcraft-cli` en la configuración de la extensión.

### Claude Code y Cowork (plugin)

Añade el marketplace `jhonsu01/sunsam-plugins` (en Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; en la app de Claude: *Plugins → Añadir → Añadir marketplace*) e instala **figcraft-bridge**.

### Sunsam Code

Instala **FigCraft Bridge** desde el marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), o suelta el `.mcpb` en *MCP → Instalar extensión*.

### Codex (OpenAI)

**Recomendado — el marketplace (recibe actualizaciones):** *Complementos → Añadir → Añadir marketplace*, origen `jhonsu01/craft-marketplace`, referencia `main`, y luego instala **FigCraft Bridge** desde **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Las versiones nuevas llegan al actualizar el marketplace. O sube el zip (Codex lo guarda en tu cuenta y rechaza un zip más nuevo con el mismo nombre):

1. Descarga `figcraft-mcp-server-<versión>-codex.zip` de la [última versión](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. En Codex: *Complementos → Añadir → Nuevo complemento*, elige el zip y pulsa **Añadir complemento**.
3. Codex arranca el servidor con `node`, así que Node.js ≥ 20 debe estar en el `PATH`. Si FigCraft no está en una ubicación estándar, define `FIGCRAFT_DIR` o `FIGCRAFT_CLI` como variables de entorno del sistema (Codex no tiene formulario de configuración para complementos locales).

### DeepSeek Harness

1. *Plugins → Add plugin*, escribe `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server` y pulsa **Install** y luego **Enable now**.
2. Harness arranca el servidor con su propio cliente MCP y `node` (Node.js ≥ 20 en el `PATH`); las herramientas aparecen como `mcp__figcraft__<herramienta>` y los archivos de salida como tarjetas que se abren en Harness.
3. Harness aún no actualiza los plugins por sí solo: para actualizar, desinstala el plugin y vuelve a instalarlo con la misma dirección.

### Claude Code / otros clientes MCP

```bash
git clone https://github.com/jhonsu01/figcraft-mcp-server.git
cd figcraft-mcp-server
npm install
npm run build
```

Windows:

```bash
claude mcp add figcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux:

```bash
claude mcp add figcraft -- node "$PWD/dist/bundle.cjs"
```

## Configuración

| Variable | Significado |
| --- | --- |
| `FIGCRAFT_DIR` | Carpeta de FigCraft, uno de sus ejecutables, la raíz de un `.tar.gz` (con `bin/`) o `FigCraft.app`. Por defecto: detección automática |
| `FIGCRAFT_CLI` | Ruta de `figcraft-cli` / `figcraft-cli.exe` (tiene prioridad sobre `FIGCRAFT_DIR`) |
| `FIGCRAFT_APP` | Ruta de la app de escritorio cuando está en otro sitio (p. ej. una AppImage de Linux) |
| `FIGCRAFT_MCP_TIMEOUT` | Segundos máximos por llamada al motor (por defecto 3600) |

## Seguridad

- Los archivos **nunca se sobrescriben** salvo con `overwrite: true`: en carpetas se usa un nombre libre (`_2`) y un `output_path` existente es un error. Las entradas solo se leen; un archivo editado solo se guarda como copia nueva (`_edited`).
- Todas las rutas deben ser absolutas. El motor se ejecuta sin interfaz, confinado a una carpeta temporal privada en cada trabajo (las entradas se copian dentro y las salidas se mueven fuera), y nunca toca la app de FigCraft.
- Todo se ejecuta en local, sin acceso a la red. Cada tarea usa un motor privado en una carpeta temporal que se borra al final.

## Desarrollo

```bash
npm run build       # TypeScript + bundle de un solo archivo (dist/bundle.cjs)
npm test            # pruebas unitarias (lógica de rutas de Windows, macOS y Linux)
npm run test:e2e    # 23 comprobaciones de extremo a extremo por MCP stdio real (diseños sintéticos)
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # zip del plugin para Codex / DeepSeek Harness
```

Prueba de Linux en Docker (descomprime antes `figcraft-<versión>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/ruta/a/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licencia

Apache-2.0. FigCraft es © de sus autores (Storytold), MIT o Apache-2.0.
Este proyecto no está afiliado ni respaldado por FigCraft ni Storytold. Figma es una marca de Figma, Inc.
