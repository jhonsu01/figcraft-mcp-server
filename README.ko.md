<p align="center"><img src="icon.png" width="120" alt="FigCraft Bridge 아이콘"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b>
</p>

<p align="center">
  컴퓨터에 설치된 <b>FigCraft</b>로 Claude가 인터페이스를 디자인하게 하세요 — <b>Windows, macOS, Linux</b>:<br>
  오토 레이아웃 화면·웹 페이지·컴포넌트, 수정까지 해 주는 디자인 리뷰, 각 프레임의 PNG·JPG·SVG·PDF·WEBP.
</p>

---

## 왜 필요한가

[FigCraft](https://github.com/storytold/figcraft)는 Figma급 오픈 소스 인터페이스 디자인 도구로, 화면 없는 CLI(`figcraft-cli`), 명령으로 제공되는 모든 메뉴 동작, MCP 모드를 갖추고 있습니다. 이 [Model Context Protocol](https://modelcontextprotocol.io) 서버는 이를 Claude용 **파일 입력 / 파일 출력 도구**로 바꿔 다음과 같이 요청할 수 있게 합니다:

> *"버튼 컴포넌트가 있는 모바일 로그인 화면을 디자인하고 PNG와 SVG로 내보내 줘."*
> *"이 디자인의 제목을 '안녕'으로 바꾸고 배경을 크림색으로 해 줘."*
> *"이 디자인을 리뷰하고 간격, 모서리, 대비 문제를 고쳐 줘."*
> *"이 .fig 파일의 모든 프레임을 2x PNG로 내보내 줘."*

형제 프로젝트: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server), [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 플랫폼

| OS | 설치할 FigCraft 패키지 | 서버가 찾는 위치(설정 불필요) | 상태 |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI 또는 포터블 zip | `C:\Program Files\FigCraft`, `C:\Program Files\ArtCraft\FigCraft`, `%LOCALAPPDATA%\Programs\FigCraft`, `PATH` | ✅ 검증됨 (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` 또는 `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/figcraft/bin`, `~/.local/bin`, `PATH` | ✅ 검증됨 (Debian 12, 화면 없음) |
| **macOS** 11+ (Apple 실리콘 및 Intel) | `.dmg`(앱) **와 함께** `figcraft-cli-<버전>-macos-universal.zip` | `/Applications/FigCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 지원됨, Mac에서는 아직 미검증 |

모든 다운로드: [FigCraft 릴리스](https://github.com/storytold/figcraft/releases) (FreeBSD용 tar.gz도 있습니다. `FIGCRAFT_DIR`로 지정하세요). 다른 위치라면 `FIGCRAFT_DIR`(폴더, `.tar.gz` 루트 또는 `FigCraft.app`)이나 `FIGCRAFT_CLI`를 설정하세요.

- **macOS:** DMG에는 앱만 들어 있습니다. 별도의 `figcraft-cli` zip을 풀고 `figcraft-cli`를 `/usr/local/bin`으로 옮기세요(또는 `FIGCRAFT_CLI`로 지정). 처음 실행할 때 Apple 공증을 온라인으로 확인합니다.
- **Linux:** AppImage와 Flatpak에는 앱만 있고 `figcraft-cli`는 없습니다. deb, rpm 또는 tar.gz를 사용하세요. 앱이 AppImage라면 `open_in_figcraft`가 실행할 수 있도록 `FIGCRAFT_APP`을 설정하세요. GPU가 없는 서버에서 검증한 환경은 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`를 사용했습니다.

## 작동 방식

| 구성 요소 | 설명 |
| --- | --- |
| **FigCraft 엔진**(`figcraft-cli mcp --headless`) | FigCraft 자체 엔진: 레이어, 오토 레이아웃, 컴포넌트와 인스턴스, 디자인 리뷰, PNG / SVG / PDF 내보내기. 작업마다 새로 시작하고 전용 임시 폴더에 갇혀 있으며 FigCraft 앱은 건드리지 않습니다. |
| **MCP 서버**(Node.js) | 고수준 도구 10개. 레이어 트리로 디자인을 만들고, 고유 텍스트를 가진 컴포넌트 사본을 배치하며, 최상위 프레임마다 파일을 저장하고, 결과를 리뷰해 페이지 이미지를 돌려줍니다. |

## 도구

| 도구 | 기능 |
| --- | --- |
| `create_design` | 레이어 트리로 만드는 디자인: 오토 레이아웃 프레임, 텍스트, 도형, 벡터, 컴포넌트와 고유 텍스트를 가진 사본. .figcraft와 프레임별 PNG / JPG / SVG / PDF / WEBP로 저장하고 리뷰 점수를 함께 제공 |
| `edit_design` | 레이어 이름으로 디자인 변경: 속성, 텍스트, 찾아 바꾸기, 새 레이어나 사본, 삭제 또는 이름 변경. 사본으로 저장 |
| `export_design` | 디자인(.fig, .sketch, .penpot, .svg 포함) → 프레임별 PNG, JPG, SVG, PDF, WEBP 또는 편집 가능한 .figcraft |
| `review_design` | 간격, 모서리, 글꼴, 색, 대비, 이름 문제와 100점 만점 점수. 자동 수정 선택 가능 |
| `get_design_info` | 페이지, 프레임, 레이어 트리, 컴포넌트와 그 사본, 스타일, 변수, 글꼴 |
| `render_design` | 페이지 또는 지정한 프레임의 이미지 |
| `list_figcraft_catalog` | 엔진 명령, 레이어 종류, 속성, 형식 |
| `run_figcraft_commands` | 한 세션에서 모든 엔진 명령과 `create_node`, `set_properties`, `export`, `screenshot`... 실행(`$steps[N].필드` 참조) 후 저장 |
| `open_in_figcraft` | FigCraft 앱에서 디자인 열기 |
| `get_figcraft_status` | 플랫폼, 설치, 버전, 명령 |

| | |
| --- | --- |
| **읽기** | .figcraft, FigCraft / REST JSON, .fig, .sketch, .penpot(가능한 범위), .svg, 이미지 |
| **쓰기** | .figcraft, PNG, JPG, SVG, PDF, WEBP |

좌표는 디자인 단위(1단위 = 100 %에서 1 px)이며 x는 오른쪽, y는 아래쪽, 부모 프레임 기준입니다. 색은 `"#RRGGBB"`입니다.

## 예시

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

## 요구 사항

- `figcraft-cli`가 포함된 **FigCraft**(**0.19.0**으로 검증), [플랫폼](#플랫폼) 참고
- Node.js ≥ 20 (`.mcpb`로 설치할 때는 Claude Desktop에 포함)

## 설치

### Claude Desktop (권장, 모든 플랫폼)

1. [최신 릴리스](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest)에서 `figcraft-mcp-server.mcpb`를 내려받습니다.
2. 두 번 클릭하거나 Claude Desktop → *설정 → 확장 프로그램*으로 끌어다 놓고 **설치**를 누릅니다.
3. 선택: FigCraft가 표준 위치에 없다면 확장 프로그램 설정에서 해당 폴더나 `figcraft-cli` 경로를 입력합니다.

### Claude Code 및 Cowork(플러그인)

마켓플레이스 `jhonsu01/sunsam-plugins`를 추가하고(Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`, Claude 앱: *플러그인 → 추가 → 마켓플레이스 추가*) **figcraft-bridge**를 설치합니다.

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 마켓플레이스에서 **FigCraft Bridge**를 설치하거나 `.mcpb`를 *MCP → 확장 프로그램 설치*에 끌어다 놓으세요.

### Codex (OpenAI)

**권장 — 마켓플레이스(업데이트 받음):** *플러그인 → 추가 → 마켓플레이스 추가*에서 소스 `jhonsu01/craft-marketplace`, 참조 `main`을 지정한 뒤 **Craft Bridges**에서 **FigCraft Bridge**를 설치합니다([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). 마켓플레이스를 새로 고치면 새 버전이 설치됩니다. 또는 zip을 업로드합니다(Codex는 계정에 저장하고 같은 이름의 새 zip은 거부합니다):

1. [최신 릴리스](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest)에서 `figcraft-mcp-server-<버전>-codex.zip`을 내려받습니다.
2. Codex에서 *플러그인 → 추가 → 새 플러그인*을 열고 zip을 선택한 뒤 **플러그인 추가**를 누릅니다.
3. Codex는 `node`로 서버를 시작하므로 `PATH`에 Node.js ≥ 20이 있어야 합니다. FigCraft가 표준 위치에 없다면 `FIGCRAFT_DIR` 또는 `FIGCRAFT_CLI`를 시스템 환경 변수로 설정하세요(Codex에는 로컬 플러그인용 설정 화면이 없습니다).

### DeepSeek Harness

1. *Plugins → Add plugin*에서 `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server`를 입력하고 **Install**, 이어서 **Enable now**를 누릅니다.
2. Harness는 자체 MCP 클라이언트와 `node`(`PATH`에 Node.js ≥ 20 필요)로 서버를 시작합니다. 도구는 `mcp__figcraft__<도구>`로 표시되고, 출력 파일은 Harness에서 열리는 카드로 표시됩니다.
3. Harness는 아직 플러그인을 자동으로 업데이트하지 않습니다. 업데이트하려면 플러그인을 제거한 뒤 같은 주소로 다시 설치하세요.

### Claude Code / 기타 MCP 클라이언트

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

## 설정

| 변수 | 의미 |
| --- | --- |
| `FIGCRAFT_DIR` | FigCraft 폴더, 그 안의 실행 파일, `.tar.gz` 루트(`bin/` 포함) 또는 `FigCraft.app`. 기본값: 자동 감지 |
| `FIGCRAFT_CLI` | `figcraft-cli` / `figcraft-cli.exe` 경로(`FIGCRAFT_DIR`보다 우선) |
| `FIGCRAFT_APP` | 데스크톱 앱이 다른 곳에 있을 때의 경로(예: Linux AppImage) |
| `FIGCRAFT_MCP_TIMEOUT` | 엔진 호출당 최대 초(기본값 3600) |

## 안전

- `overwrite: true`가 아니면 파일을 **절대 덮어쓰지 않습니다**: 폴더에서는 빈 이름(`_2`)을 쓰고, 이미 있는 `output_path`는 오류입니다. 입력 파일은 읽기만 하며, 편집한 파일은 새 사본(`_edited`)으로만 저장됩니다.
- 모든 경로는 절대 경로여야 합니다. 엔진은 화면 없이 실행되며 작업마다 전용 임시 폴더에 갇혀 있고(입력은 그 안으로 복사, 출력은 밖으로 이동), FigCraft 앱은 절대 건드리지 않습니다.
- 모든 작업은 네트워크 접근 없이 로컬에서 실행됩니다. 작업마다 임시 폴더에서 전용 엔진을 사용하고, 끝나면 폴더를 삭제합니다.

## 개발

```bash
npm run build       # TypeScript + 단일 파일 번들(dist/bundle.cjs)
npm test            # 단위 테스트(Windows, macOS, Linux 경로 처리)
npm run test:e2e    # 실제 MCP stdio로 23개 엔드투엔드 검사(합성 디자인)
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 플러그인 zip
```

Docker에서 Linux 테스트(먼저 `figcraft-<버전>-linux-x86_64.tar.gz`를 풀어 두세요):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## 라이선스

Apache-2.0. FigCraft의 저작권은 저작자(Storytold)에게 있으며 MIT 또는 Apache-2.0으로 제공됩니다.
이 프로젝트는 FigCraft 또는 Storytold와 관련이 없으며 이들의 보증을 받지 않았습니다. Word는 Microsoft의 상표입니다.
