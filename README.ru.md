<p align="center"><img src="icon.png" width="120" alt="Значок FigCraft Bridge"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <b>Русский</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Пусть Claude проектирует интерфейсы в <b>FigCraft</b>, установленном на вашем компьютере, — <b>Windows, macOS и Linux</b>:<br>
  экраны, веб-страницы и компоненты с автолейаутом, проверка дизайна с исправлениями, а также PNG, JPG, SVG, PDF и WEBP каждого фрейма.
</p>

---

## Зачем

[FigCraft](https://github.com/storytold/figcraft) — открытый инструмент для дизайна интерфейсов в духе Figma с CLI без интерфейса (`figcraft-cli`), каждым действием меню в виде команды и режимом MCP. Этот сервер [Model Context Protocol](https://modelcontextprotocol.io) превращает его в **инструменты «файл на входе — файл на выходе»** для Claude, чтобы можно было попросить:

> *«Сделай мобильный экран входа с компонентом кнопки и экспортируй в PNG и SVG».*
> *«Поменяй заголовок этого дизайна на „Привет“ и сделай фон кремовым».*
> *«Проверь этот дизайн и исправь отступы, скругления и контраст».*
> *«Экспортируй каждый фрейм этого .fig-файла в PNG 2x».*

Родственные проекты: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) и [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Платформы

| ОС | Какой пакет FigCraft установить | Где сервер его находит (без настройки) | Статус |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI или переносной zip | `C:\Program Files\FigCraft`, `C:\Program Files\ArtCraft\FigCraft`, `%LOCALAPPDATA%\Programs\FigCraft`, `PATH` | ✅ Проверено (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` или `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/figcraft/bin`, `~/.local/bin`, `PATH` | ✅ Проверено (Debian 12, без графики) |
| **macOS** 11+ (Apple silicon и Intel) | `.dmg` (приложение) **плюс** `figcraft-cli-<версия>-macos-universal.zip` | `/Applications/FigCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Поддерживается, на Mac ещё не проверено |

Все загрузки: [релизы FigCraft](https://github.com/storytold/figcraft/releases) (есть и tar.gz для FreeBSD — укажите его в `FIGCRAFT_DIR`). В любом другом месте задайте `FIGCRAFT_DIR` (папка, корень `.tar.gz` или `FigCraft.app`) или `FIGCRAFT_CLI`.

- **macOS:** в DMG только само приложение. Распакуйте отдельный zip с `figcraft-cli` и переместите `figcraft-cli` в `/usr/local/bin` (или укажите его в `FIGCRAFT_CLI`). При первом запуске нотаризация Apple проверяется через интернет.
- **Linux:** AppImage и Flatpak содержат только приложение, без `figcraft-cli`; используйте deb, rpm или tar.gz. Для приложения в AppImage задайте `FIGCRAFT_APP`, чтобы `open_in_figcraft` мог его запустить. На сервере без GPU в проверенной конфигурации использовались `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Как это работает

| Часть | Что это |
| --- | --- |
| **Движок FigCraft** (`figcraft-cli mcp --headless`) | Собственный движок FigCraft: слои, автолейаут, компоненты и экземпляры, проверка дизайна и экспорт в PNG / SVG / PDF. Запускается заново для каждой задачи, ограничен отдельной временной папкой и никогда не трогает приложение FigCraft. |
| **MCP-сервер** (Node.js) | 10 высокоуровневых инструментов. Собирает дизайн из дерева слоёв, размещает копии компонентов со своим текстом, сохраняет по файлу на каждый основной фрейм, проверяет результат и возвращает изображение страницы. |

## Инструменты

| Инструмент | Что делает |
| --- | --- |
| `create_design` | Дизайн из дерева слоёв: фреймы с автолейаутом, текст, фигуры, векторы, компоненты и их копии со своим текстом; сохраняется как .figcraft и PNG / JPG / SVG / PDF / WEBP по фреймам, с оценкой проверки |
| `edit_design` | Меняет дизайн по именам слоёв: свойства, тексты, поиск и замена, новые слои или копии, удаление и переименование; сохраняется как копия |
| `export_design` | Дизайны (также .fig, .sketch, .penpot, .svg) → PNG, JPG, SVG, PDF, WEBP по фреймам или редактируемый .figcraft |
| `review_design` | Замечания по отступам, скруглениям, шрифтам, цвету, контрасту и именам с оценкой из 100; автоматические исправления по желанию |
| `get_design_info` | Страницы, фреймы, дерево слоёв, компоненты с копиями, стили, переменные и шрифты |
| `render_design` | Изображения страницы или заданных фреймов |
| `list_figcraft_catalog` | Команды движка, типы слоёв, свойства и форматы |
| `run_figcraft_commands` | Любые команды движка плюс `create_node`, `set_properties`, `export`, `screenshot`... в одном сеансе (ссылки `$steps[N].поле`), затем сохранение |
| `open_in_figcraft` | Открывает дизайны в приложении FigCraft |
| `get_figcraft_status` | Платформа, установка, версия и команды |

| | |
| --- | --- |
| **Читает** | .figcraft, JSON FigCraft / REST, .fig, .sketch, .penpot (по возможности), .svg, изображения |
| **Пишет** | .figcraft, PNG, JPG, SVG, PDF, WEBP |

Координаты — единицы дизайна (1 единица = 1 px при 100 %), x вправо, y вниз, относительно родительского фрейма. Цвета — `"#RRGGBB"`.

## Пример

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

## Требования

- **FigCraft** с `figcraft-cli` (проверено на **0.19.0**); см. [Платформы](#платформы)
- Node.js ≥ 20 (входит в Claude Desktop при установке `.mcpb`)

## Установка

### Claude Desktop (рекомендуется, все платформы)

1. Скачайте `figcraft-mcp-server.mcpb` из [последнего релиза](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. Дважды щёлкните по файлу (или перетащите его в Claude Desktop → *Настройки → Расширения*) и нажмите **Установить**.
3. По желанию: если FigCraft установлен не в стандартное место, укажите его папку или путь к `figcraft-cli` в настройках расширения.

### Claude Code и Cowork (плагин)

Добавьте маркетплейс `jhonsu01/sunsam-plugins` (в Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; в приложении Claude: *Plugins → Add → Add marketplace*) и установите **figcraft-bridge**.

### Sunsam Code

Установите **FigCraft Bridge** из маркетплейса [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) или перетащите `.mcpb` в *MCP → Установить расширение*.

### Codex (OpenAI)

**Рекомендуется — маркетплейс (получает обновления):** *Плагины → Добавить → Добавить маркетплейс*, источник `jhonsu01/craft-marketplace`, ссылка `main`, затем установите **FigCraft Bridge** из **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Новые версии приходят при обновлении маркетплейса. Или загрузите zip (Codex сохранит его в вашей учётной записи и отклонит более новый zip с тем же именем):

1. Скачайте `figcraft-mcp-server-<версия>-codex.zip` из [последнего релиза](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. В Codex: *Плагины → Добавить → Новый плагин*, выберите zip и нажмите **Добавить плагин**.
3. Codex запускает сервер через `node`, поэтому Node.js ≥ 20 должен быть в `PATH`. Если FigCraft установлен не в стандартное место, задайте `FIGCRAFT_DIR` или `FIGCRAFT_CLI` как системные переменные окружения (у Codex нет формы настроек для локальных плагинов).

### DeepSeek Harness

1. *Plugins → Add plugin*, введите `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server` и нажмите **Install**, затем **Enable now**.
2. Harness запускает сервер через свой MCP-клиент и `node` (Node.js ≥ 20 в `PATH`); инструменты появляются как `mcp__figcraft__<инструмент>`, а выходные файлы — как карточки, которые открываются в Harness.
3. Harness пока не обновляет плагины сам: чтобы обновить, удалите плагин и установите его снова по тому же адресу.

### Claude Code / другие MCP-клиенты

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

## Настройка

| Переменная | Значение |
| --- | --- |
| `FIGCRAFT_DIR` | Папка FigCraft, один из его исполняемых файлов, корень `.tar.gz` (с `bin/`) или `FigCraft.app`. По умолчанию: автоопределение |
| `FIGCRAFT_CLI` | Путь к `figcraft-cli` / `figcraft-cli.exe` (важнее, чем `FIGCRAFT_DIR`) |
| `FIGCRAFT_APP` | Путь к настольному приложению, если оно лежит в другом месте (например, AppImage в Linux) |
| `FIGCRAFT_MCP_TIMEOUT` | Максимум секунд на один вызов движка (по умолчанию 3600) |

## Безопасность

- Файлы **никогда не перезаписываются** без `overwrite: true`: в папках берётся свободное имя (`_2`), а существующий `output_path` — ошибка. Входные файлы только читаются; изменённый файл сохраняется только как новая копия (`_edited`).
- Все пути должны быть абсолютными. Движок работает без интерфейса, ограниченный отдельной временной папкой для каждой задачи (входные файлы копируются туда, результаты переносятся оттуда), и никогда не трогает приложение FigCraft.
- Всё выполняется локально, без доступа к сети. Каждая задача использует отдельный движок во временной папке, которая удаляется в конце.

## Разработка

```bash
npm run build       # TypeScript + бандл в одном файле (dist/bundle.cjs)
npm test            # модульные тесты (логика путей Windows, macOS и Linux)
npm run test:e2e    # 27 сквозных проверок через настоящий MCP stdio (синтетические дизайны)
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # zip плагина для Codex / DeepSeek Harness
```

Проверка Linux в Docker (сначала распакуйте `figcraft-<версия>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/путь/к/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Лицензия

Apache-2.0. FigCraft © его авторы (Storytold), MIT или Apache-2.0.
Этот проект не связан с FigCraft или Storytold и не одобрен ими. Figma — товарный знак Figma, Inc.
