<p align="center"><img src="icon.png" width="120" alt="FigCraft Bridge 图标"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  让 Claude 用你电脑上安装的 <b>FigCraft</b> 设计界面 — <b>Windows、macOS 和 Linux</b>：<br>
  带自动布局的屏幕、网页和组件，带修复的设计审查，以及每个画框的 PNG、JPG、SVG、PDF 和 WEBP。
</p>

---

## 为什么

[FigCraft](https://github.com/storytold/figcraft) 是一款开源的、类似 Figma 的界面设计工具，带无界面 CLI（`figcraft-cli`）、以命令形式提供的每个菜单操作和 MCP 模式。这个 [Model Context Protocol](https://modelcontextprotocol.io) 服务器把它变成供 Claude 使用的**文件进 / 文件出工具**，你可以这样提问：

> *"设计一个带按钮组件的手机登录界面，导出为 PNG 和 SVG。"*
> *"把这个设计的标题改成「你好」，背景改成米色。"*
> *"审查这个设计，修复间距、圆角和对比度问题。"*
> *"把这个 .fig 文件的每个画框导出为 2 倍 PNG。"*

同系列项目： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) 和 [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 平台

| 系统 | 需要安装的 FigCraft 包 | 服务器自动查找的位置（无需配置） | 状态 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI 或便携 zip | `C:\Program Files\FigCraft`、`%LOCALAPPDATA%\Programs\FigCraft`、`PATH` | ✅ 已验证（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` 或 `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/figcraft/bin`、`~/.local/bin`、`PATH` | ✅ 已验证（Debian 12，无界面） |
| **macOS** 11+（Apple 芯片和 Intel） | `.dmg`（应用）**加上** `figcraft-cli-<版本>-macos-universal.zip` | `/Applications/FigCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 已支持，尚未在 Mac 上测试 |

全部下载：[FigCraft 发布页](https://github.com/storytold/figcraft/releases)（另有 FreeBSD 的 tar.gz，将 `FIGCRAFT_DIR` 指向它即可）。其他位置：设置 `FIGCRAFT_DIR`（文件夹、`.tar.gz` 根目录或 `FigCraft.app`）或 `FIGCRAFT_CLI`。

- **macOS：** DMG 只包含应用。解压单独的 `figcraft-cli` zip，把 `figcraft-cli` 移到 `/usr/local/bin`（或用 `FIGCRAFT_CLI` 指向它）。首次运行会联网检查 Apple 公证。
- **Linux：** AppImage 和 Flatpak 只包含应用，不含 `figcraft-cli`；请使用 deb、rpm 或 tar.gz。若应用是 AppImage，请设置 `FIGCRAFT_APP`，以便 `open_in_figcraft` 能启动它。在没有 GPU 的服务器上，已验证的环境安装了 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`。

## 工作原理

| 组成部分 | 说明 |
| --- | --- |
| **FigCraft 引擎**（`figcraft-cli mcp --headless`） | FigCraft 自己的引擎：图层、自动布局、组件与实例、设计审查以及 PNG / SVG / PDF 导出。每个任务都全新启动，被限制在私有临时文件夹中，绝不触及 FigCraft 应用。 |
| **MCP 服务器**（Node.js） | 10 个高级工具。根据图层树构建设计，放置带自身文字的组件副本，每个顶层画框保存一个文件，审查结果并返回页面图片。 |

## 工具

| 工具 | 功能 |
| --- | --- |
| `create_design` | 根据图层树创建设计：带自动布局的画框、文字、形状、矢量、组件及其带自身文字的副本；保存为 .figcraft 及每个画框的 PNG / JPG / SVG / PDF / WEBP，并附审查分数 |
| `edit_design` | 按图层名修改设计：属性、文字、查找替换、新图层或副本、删除或重命名；另存为副本 |
| `export_design` | 设计（也包括 .fig、.sketch、.penpot、.svg）→ 每个画框的 PNG、JPG、SVG、PDF、WEBP，或可编辑的 .figcraft |
| `review_design` | 间距、圆角、字体、颜色、对比度和命名问题，给出 100 分制评分；可选自动修复 |
| `get_design_info` | 页面、画框、图层树、组件及其副本、样式、变量和字体 |
| `render_design` | 页面或指定画框的图片 |
| `list_figcraft_catalog` | 引擎命令、图层类型、属性和格式 |
| `run_figcraft_commands` | 在一个会话中运行任意引擎命令以及 `create_node`、`set_properties`、`export`、`screenshot`...（`$steps[N].字段` 引用），然后保存 |
| `open_in_figcraft` | 在 FigCraft 应用中打开设计 |
| `get_figcraft_status` | 平台、安装、版本和命令 |

| | |
| --- | --- |
| **读取** | .figcraft、FigCraft / REST JSON、.fig、.sketch、.penpot（尽力导入）、.svg、图片 |
| **写入** | .figcraft、PNG、JPG、SVG、PDF、WEBP |

坐标为设计单位（1 单位 = 100 % 下的 1 px），x 向右、y 向下，相对于父画框。颜色为 `"#RRGGBB"`。

## 示例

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

## 要求

- 带 `figcraft-cli` 的 **FigCraft**（已用 **0.19.0** 测试）；见[平台](#平台)
- Node.js ≥ 20（通过 `.mcpb` 安装时由 Claude Desktop 自带）

## 安装

### Claude Desktop（推荐，所有平台）

1. 从[最新发布](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest)下载 `figcraft-mcp-server.mcpb`。
2. 双击它（或拖入 Claude Desktop → *设置 → 扩展*），然后点击 **安装**。
3. 可选：如果 FigCraft 不在标准位置，在扩展设置中填写其文件夹或 `figcraft-cli` 的路径。

### Claude Code 与 Cowork（插件）

添加插件市场 `jhonsu01/sunsam-plugins`（Claude Code 中：`/plugin marketplace add jhonsu01/sunsam-plugins`；Claude 应用中：*插件 → 添加 → 添加插件市场*），然后安装 **figcraft-bridge**。

### Sunsam Code

从 [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 插件市场安装 **FigCraft Bridge**，或把 `.mcpb` 拖到 *MCP → 安装扩展*。

### Codex（OpenAI）

**推荐 —— 插件市场（可获得更新）：** *插件 → 添加 → 添加插件市场*，来源 `jhonsu01/craft-marketplace`，引用 `main`，然后从 **Craft Bridges** 安装 **FigCraft Bridge**（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。刷新插件市场即可获得新版本。或者上传 zip（Codex 会把它保存在你的账户中，并拒绝同名的新版 zip）：

1. 从[最新发布](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest)下载 `figcraft-mcp-server-<版本>-codex.zip`。
2. 在 Codex 中：*插件 → 添加 → 新插件*，选择该 zip，然后点击 **添加插件**。
3. Codex 用 `node` 启动服务器，因此 `PATH` 中必须有 Node.js ≥ 20。如果 FigCraft 不在标准位置，请把 `FIGCRAFT_DIR` 或 `FIGCRAFT_CLI` 设为系统环境变量（Codex 没有本地插件的设置表单）。

### DeepSeek Harness

1. *Plugins → Add plugin*，输入 `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server`，点击 **Install**，再点击 **Enable now**。
2. Harness 用自带的 MCP 客户端和 `node`（`PATH` 中需有 Node.js ≥ 20）启动服务器；工具显示为 `mcp__figcraft__<工具>`，输出文件显示为可在 Harness 中打开的卡片。
3. Harness 目前不会自动更新插件：要更新，请卸载插件后用同一地址重新安装。

### Claude Code / 其他 MCP 客户端

```bash
git clone https://github.com/jhonsu01/figcraft-mcp-server.git
cd figcraft-mcp-server
npm install
npm run build
```

Windows：

```bash
claude mcp add figcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux：

```bash
claude mcp add figcraft -- node "$PWD/dist/bundle.cjs"
```

## 配置

| 变量 | 含义 |
| --- | --- |
| `FIGCRAFT_DIR` | FigCraft 文件夹、其中某个可执行文件、`.tar.gz` 根目录（含 `bin/`）或 `FigCraft.app`。默认：自动检测 |
| `FIGCRAFT_CLI` | `figcraft-cli` / `figcraft-cli.exe` 的路径（优先于 `FIGCRAFT_DIR`） |
| `FIGCRAFT_APP` | 桌面应用在其他位置时的路径（例如 Linux 的 AppImage） |
| `FIGCRAFT_MCP_TIMEOUT` | 每次调用引擎的最长秒数（默认 3600） |

## 安全

- 除非设置 `overwrite: true`，否则**绝不覆盖**文件：在文件夹中会使用空闲的名称（`_2`），已存在的 `output_path` 会报错。输入文件只读；编辑后的文件只会另存为新副本（`_edited`）。
- 所有路径必须是绝对路径。引擎以无界面方式运行，每个任务都被限制在一个私有临时文件夹中（输入复制进去，输出移出来），绝不会触及 FigCraft 应用。
- 一切都在本地运行，不访问网络。每个任务使用独立引擎，运行在结束后会被删除的临时文件夹中。

## 开发

```bash
npm run build       # TypeScript + 单文件 bundle（dist/bundle.cjs）
npm test            # 单元测试（Windows、macOS 和 Linux 路径逻辑）
npm run test:e2e    # 27 项端到端检查，通过真实 MCP stdio 运行（合成设计）
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 插件 zip
```

在 Docker 中测试 Linux（先解压 `figcraft-<版本>-linux-x86_64.tar.gz`）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## 许可证

Apache-2.0。FigCraft 版权归其作者（Storytold）所有，采用 MIT 或 Apache-2.0。
本项目与 FigCraft 或 Storytold 无关，也未获其认可。Figma 是 Figma, Inc 的商标。
