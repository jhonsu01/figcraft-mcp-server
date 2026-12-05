<p align="center"><img src="icon.png" width="120" alt="FigCraft Bridge アイコン"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  お使いのコンピューターにインストールされた <b>FigCraft</b> で Claude にインターフェースをデザインさせます — <b>Windows、macOS、Linux</b>：<br>
  オートレイアウトの画面・Web ページ・コンポーネント、修正付きのデザインレビュー、各フレームの PNG・JPG・SVG・PDF・WEBP。
</p>

---

## なぜ

[FigCraft](https://github.com/storytold/figcraft) は Figma クラスのオープンソースのインターフェースデザインツールで、画面なしの CLI（`figcraft-cli`）、コマンドとしてのすべてのメニュー操作、MCP モードを備えています。この [Model Context Protocol](https://modelcontextprotocol.io) サーバーはそれを Claude 用の**ファイル入力 / ファイル出力ツール**にするので、次のように頼めます：

> *「ボタンコンポーネント付きのモバイルのサインイン画面をデザインして、PNG と SVG で書き出して。」*
> *「このデザインのタイトルを『こんにちは』にして、背景をクリーム色にして。」*
> *「このデザインをレビューして、余白・角丸・コントラストを直して。」*
> *「この .fig ファイルの各フレームを 2x の PNG で書き出して。」*

姉妹プロジェクト： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server)、[audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 対応プラットフォーム

| OS | インストールする FigCraft パッケージ | サーバーが探す場所（設定不要） | 状態 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI またはポータブル zip | `C:\Program Files\FigCraft`、`%LOCALAPPDATA%\Programs\FigCraft`、`PATH` | ✅ 検証済み（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` または `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/figcraft/bin`、`~/.local/bin`、`PATH` | ✅ 検証済み（Debian 12、画面なし） |
| **macOS** 11+（Apple シリコンと Intel） | `.dmg`（アプリ）**に加えて** `figcraft-cli-<バージョン>-macos-universal.zip` | `/Applications/FigCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 対応済み、Mac では未検証 |

ダウンロード：[FigCraft のリリース](https://github.com/storytold/figcraft/releases)（FreeBSD 用の tar.gz もあります。`FIGCRAFT_DIR` で指定してください）。それ以外の場所なら `FIGCRAFT_DIR`（フォルダー、`.tar.gz` のルート、`FigCraft.app`）または `FIGCRAFT_CLI` を設定します。

- **macOS：** DMG にはアプリしか入っていません。別配布の `figcraft-cli` の zip を展開し、`figcraft-cli` を `/usr/local/bin` に移動してください（または `FIGCRAFT_CLI` で指定）。初回起動時に Apple の公証がオンラインで確認されます。
- **Linux：** AppImage と Flatpak にはアプリしか入っておらず、`figcraft-cli` は含まれません。deb、rpm、tar.gz を使ってください。アプリが AppImage の場合は、`open_in_figcraft` が起動できるよう `FIGCRAFT_APP` を設定します。GPU のないサーバーでの検証環境では `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig` を使いました。

## 仕組み

| 構成要素 | 内容 |
| --- | --- |
| **FigCraft エンジン**（`figcraft-cli mcp --headless`） | FigCraft 自身のエンジン：レイヤー、オートレイアウト、コンポーネントとインスタンス、デザインレビュー、PNG / SVG / PDF 書き出し。ジョブごとに新しく起動し、専用の一時フォルダーに閉じ込められ、FigCraft アプリには触れません。 |
| **MCP サーバー**（Node.js） | 10 個の高水準ツール。レイヤーのツリーからデザインを組み立て、独自のテキストを持つコンポーネントのコピーを配置し、トップレベルのフレームごとにファイルを保存し、結果をレビューしてページの画像を返します。 |

## ツール

| ツール | 機能 |
| --- | --- |
| `create_design` | レイヤーのツリーからデザイン：オートレイアウトのフレーム、テキスト、図形、ベクター、コンポーネントと独自のテキストを持つそのコピー。.figcraft とフレームごとの PNG / JPG / SVG / PDF / WEBP に保存し、レビューのスコアを付けます |
| `edit_design` | レイヤー名でデザインを変更：プロパティ、テキスト、検索と置換、新しいレイヤーやコピー、削除や名前変更。コピーとして保存 |
| `export_design` | デザイン（.fig、.sketch、.penpot、.svg も）→ フレームごとの PNG、JPG、SVG、PDF、WEBP、または編集可能な .figcraft |
| `review_design` | 余白・角丸・文字・色・コントラスト・命名の指摘と 100 点満点のスコア。自動修正も可能 |
| `get_design_info` | ページ、フレーム、レイヤーのツリー、コンポーネントとそのコピー、スタイル、変数、フォント |
| `render_design` | ページまたは指定フレームの画像 |
| `list_figcraft_catalog` | エンジンのコマンド、レイヤーの種類、プロパティ、形式 |
| `run_figcraft_commands` | 任意のエンジンコマンドと `create_node`、`set_properties`、`export`、`screenshot`... を 1 セッションで実行（`$steps[N].フィールド` 参照）し、保存 |
| `open_in_figcraft` | デザインを FigCraft アプリで開く |
| `get_figcraft_status` | プラットフォーム、インストール、バージョン、コマンド |

| | |
| --- | --- |
| **読み込み** | .figcraft、FigCraft / REST JSON、.fig、.sketch、.penpot（可能な範囲）、.svg、画像 |
| **書き出し** | .figcraft、PNG、JPG、SVG、PDF、WEBP |

座標はデザイン単位（1 単位 = 100 % で 1 px）で、x は右、y は下、親フレーム基準です。色は `"#RRGGBB"` です。

## 例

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

## 必要なもの

- `figcraft-cli` 付きの **FigCraft**（**0.19.0** で検証）。[対応プラットフォーム](#対応プラットフォーム)を参照
- Node.js ≥ 20（`.mcpb` でインストールする場合は Claude Desktop に同梱）

## インストール

### Claude Desktop（推奨、全プラットフォーム）

1. [最新リリース](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest)から `figcraft-mcp-server.mcpb` をダウンロードします。
2. ダブルクリック（または Claude Desktop → *設定 → 拡張機能* にドラッグ）して **インストール** をクリックします。
3. 任意：FigCraft が標準の場所にない場合は、拡張機能の設定でそのフォルダーか `figcraft-cli` のパスを入力します。

### Claude Code と Cowork（プラグイン）

マーケットプレイス `jhonsu01/sunsam-plugins` を追加し（Claude Code では `/plugin marketplace add jhonsu01/sunsam-plugins`、Claude アプリでは *プラグイン → 追加 → マーケットプレイスを追加*）、**figcraft-bridge** をインストールします。

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) のマーケットプレイスから **FigCraft Bridge** をインストールするか、`.mcpb` を *MCP → 拡張機能をインストール* にドロップします。

### Codex（OpenAI）

**推奨 — マーケットプレイス（更新を受け取れます）：** *プラグイン → 追加 → マーケットプレイスを追加* で、ソースに `jhonsu01/craft-marketplace`、参照に `main` を指定し、**Craft Bridges** から **FigCraft Bridge** をインストールします（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。新しいバージョンはマーケットプレイスの更新で届きます。または zip をアップロードします（Codex はアカウントに保存し、同じ名前の新しい zip を拒否します）：

1. [最新リリース](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest)から `figcraft-mcp-server-<バージョン>-codex.zip` をダウンロードします。
2. Codex で *プラグイン → 追加 → 新しいプラグイン* を開き、zip を選んで **プラグインを追加** をクリックします。
3. Codex はサーバーを `node` で起動するため、`PATH` に Node.js ≥ 20 が必要です。FigCraft が標準の場所にない場合は、`FIGCRAFT_DIR` または `FIGCRAFT_CLI` をシステムの環境変数として設定してください（Codex にはローカルプラグイン用の設定画面がありません）。

### DeepSeek Harness

1. *Plugins → Add plugin* で `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server` を入力し、**Install**、続けて **Enable now** をクリックします。
2. Harness は独自の MCP クライアントと `node`（`PATH` に Node.js ≥ 20 が必要）でサーバーを起動します。ツールは `mcp__figcraft__<ツール>` として表示され、出力ファイルは Harness で開けるカードになります。
3. Harness はまだプラグインを自動更新しません。更新するには、プラグインをアンインストールして同じアドレスで再インストールしてください。

### Claude Code / その他の MCP クライアント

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

## 設定

| 変数 | 意味 |
| --- | --- |
| `FIGCRAFT_DIR` | FigCraft のフォルダー、その実行ファイルのいずれか、`.tar.gz` のルート（`bin/` を含む）または `FigCraft.app`。既定：自動検出 |
| `FIGCRAFT_CLI` | `figcraft-cli` / `figcraft-cli.exe` のパス（`FIGCRAFT_DIR` より優先） |
| `FIGCRAFT_APP` | デスクトップアプリが別の場所にある場合のパス（例：Linux の AppImage） |
| `FIGCRAFT_MCP_TIMEOUT` | エンジン呼び出し 1 回あたりの最大秒数（既定 3600） |

## 安全性

- `overwrite: true` でない限りファイルは**上書きされません**：フォルダーでは空いている名前（`_2`）を使い、既存の `output_path` はエラーになります。入力は読み取るだけで、編集したファイルは新しいコピー（`_edited`）としてのみ保存されます。
- パスはすべて絶対パスで指定します。エンジンは画面なしで動き、ジョブごとの専用一時フォルダーに閉じ込められ（入力はそこへコピーし、出力はそこから移動）、FigCraft アプリには一切触れません。
- すべてローカルで実行され、ネットワークにはアクセスしません。ジョブごとに専用のエンジンを一時フォルダーで動かし、最後に削除します。

## 開発

```bash
npm run build       # TypeScript + 単一ファイルのバンドル（dist/bundle.cjs）
npm test            # ユニットテスト（Windows、macOS、Linux のパス処理）
npm run test:e2e    # 実際の MCP stdio による 23 のエンドツーエンドチェック（合成デザイン）
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 用プラグイン zip
```

Docker での Linux テスト（先に `figcraft-<バージョン>-linux-x86_64.tar.gz` を展開）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## ライセンス

Apache-2.0。FigCraft の著作権はその作者（Storytold）に帰属し、MIT または Apache-2.0 で提供されています。
本プロジェクトは FigCraft および Storytold とは無関係であり、承認も受けていません。Figma は Figma, Inc の商標です。
