<p align="center"><img src="icon.png" width="120" alt="FigCraft-Bridge-Symbol"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <b>Deutsch</b> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Lassen Sie Claude Oberflächen mit dem auf Ihrem Rechner installierten <b>FigCraft</b> gestalten — <b>Windows, macOS und Linux</b>:<br>
  Bildschirme, Webseiten und Komponenten mit Auto-Layout, ein Design-Review mit Korrekturen sowie PNG, JPG, SVG, PDF und WEBP jedes Frames.
</p>

---

## Warum

[FigCraft](https://github.com/storytold/figcraft) ist ein quelloffenes Werkzeug für Oberflächendesign im Stil von Figma mit einer CLI ohne Oberfläche (`figcraft-cli`), jeder Menüaktion als Befehl und einem MCP-Modus. Dieser [Model Context Protocol](https://modelcontextprotocol.io)-Server macht daraus **Werkzeuge mit Datei als Ein- und Ausgabe** für Claude, sodass Sie etwa bitten können:

> *„Entwirf einen mobilen Anmeldebildschirm mit einer Button-Komponente und exportiere ihn als PNG und SVG.“*
> *„Ändere den Titel dieses Designs in ‚Hallo‘ und mach den Hintergrund cremefarben.“*
> *„Prüfe dieses Design und behebe Abstände, Radien und Kontrast.“*
> *„Exportiere jeden Frame dieser .fig-Datei als PNG in 2x.“*

Geschwister von [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) und [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plattformen

| Betriebssystem | Zu installierendes FigCraft-Paket | Wo der Server es findet (ohne Einrichtung) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI oder portables Zip | `C:\Program Files\FigCraft`, `C:\Program Files\ArtCraft\FigCraft`, `%LOCALAPPDATA%\Programs\FigCraft`, `PATH` | ✅ Geprüft (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` oder `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/figcraft/bin`, `~/.local/bin`, `PATH` | ✅ Geprüft (Debian 12, ohne Oberfläche) |
| **macOS** 11+ (Apple Silicon und Intel) | `.dmg` (die App) **plus** `figcraft-cli-<version>-macos-universal.zip` | `/Applications/FigCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Unterstützt, noch nicht auf einem Mac getestet |

Alle Downloads: [FigCraft-Releases](https://github.com/storytold/figcraft/releases) (es gibt auch ein FreeBSD-tar.gz; setzen Sie `FIGCRAFT_DIR` darauf). An jedem anderen Ort: `FIGCRAFT_DIR` (Ordner, `.tar.gz`-Wurzel oder `FigCraft.app`) oder `FIGCRAFT_CLI` setzen.

- **macOS:** Das DMG enthält nur die App. Entpacken Sie das separate `figcraft-cli`-Zip und verschieben Sie `figcraft-cli` nach `/usr/local/bin` (oder setzen Sie `FIGCRAFT_CLI` darauf). Beim ersten Start wird Apples Notarisierung online geprüft.
- **Linux:** AppImage und Flatpak enthalten nur die App, nicht `figcraft-cli`; verwenden Sie deb, rpm oder tar.gz. Für eine AppImage-App setzen Sie `FIGCRAFT_APP`, damit `open_in_figcraft` sie starten kann. Auf einem Server ohne GPU nutzte die geprüfte Einrichtung `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Funktionsweise

| Teil | Was es ist |
| --- | --- |
| **FigCraft-Engine** (`figcraft-cli mcp --headless`) | Die eigene Engine von FigCraft: Ebenen, Auto-Layout, Komponenten und Instanzen, das Design-Review und die PNG- / SVG- / PDF-Exporter. Für jeden Auftrag neu gestartet, auf einen privaten temporären Ordner beschränkt, und sie berührt nie die FigCraft-App. |
| **MCP-Server** (Node.js) | 10 Werkzeuge auf hoher Ebene. Baut ein Design aus einem Ebenenbaum, setzt Komponentenkopien mit eigenem Text, speichert eine Datei pro Haupt-Frame, prüft das Ergebnis und liefert ein Bild der Seite. |

## Werkzeuge

| Werkzeug | Was es tut |
| --- | --- |
| `create_design` | Ein Design aus einem Ebenenbaum: Frames mit Auto-Layout, Text, Formen, Vektoren, Komponenten und Kopien davon mit eigenem Text; gespeichert als .figcraft und PNG / JPG / SVG / PDF / WEBP pro Frame, mit der Review-Punktzahl |
| `edit_design` | Ändert ein Design nach Ebenennamen: Eigenschaften, Texte, Suchen und Ersetzen, neue Ebenen oder Kopien, Löschen oder Umbenennen; als Kopie gespeichert |
| `export_design` | Designs (auch .fig, .sketch, .penpot, .svg) → PNG, JPG, SVG, PDF, WEBP pro Frame oder bearbeitbares .figcraft |
| `review_design` | Befunde zu Abständen, Radien, Schrift, Farbe, Kontrast und Benennung mit Punktzahl bis 100; optionale automatische Korrekturen |
| `get_design_info` | Seiten, Frames, der Ebenenbaum, Komponenten mit ihren Kopien, Stile, Variablen und Schriften |
| `render_design` | Bilder einer Seite oder bestimmter Frames |
| `list_figcraft_catalog` | Engine-Befehle, Ebenentypen, Eigenschaften und Formate |
| `run_figcraft_commands` | Beliebige Engine-Befehle plus `create_node`, `set_properties`, `export`, `screenshot`... in einer Sitzung (Verweise `$steps[N].feld`), danach speichern |
| `open_in_figcraft` | Öffnet Designs in der FigCraft-App |
| `get_figcraft_status` | Plattform, Installation, Version und Befehle |

| | |
| --- | --- |
| **Liest** | .figcraft, FigCraft- / REST-JSON, .fig, .sketch, .penpot (bestmöglich), .svg, Bilder |
| **Schreibt** | .figcraft, PNG, JPG, SVG, PDF, WEBP |

Koordinaten sind Designeinheiten (1 Einheit = 1 px bei 100 %), x nach rechts und y nach unten, relativ zum Eltern-Frame. Farben sind `"#RRGGBB"`.

## Beispiel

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

## Voraussetzungen

- **FigCraft** mit `figcraft-cli` (getestet mit **0.19.0**); siehe [Plattformen](#plattformen)
- Node.js ≥ 20 (bei `.mcpb`-Installationen in Claude Desktop enthalten)

## Installation

### Claude Desktop (empfohlen, alle Plattformen)

1. Laden Sie `figcraft-mcp-server.mcpb` aus dem [neuesten Release](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest) herunter.
2. Doppelklicken Sie darauf (oder ziehen Sie sie in Claude Desktop → *Einstellungen → Erweiterungen*) und klicken Sie auf **Installieren**.
3. Optional: Liegt FigCraft nicht an einem Standardort, geben Sie in den Einstellungen der Erweiterung den Ordner oder den Pfad zu `figcraft-cli` an.

### Claude Code und Cowork (Plugin)

Fügen Sie den Marketplace `jhonsu01/sunsam-plugins` hinzu (in Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; in der Claude-App: *Plugins → Hinzufügen → Marketplace hinzufügen*) und installieren Sie **figcraft-bridge**.

### Sunsam Code

Installiere **FigCraft Bridge** aus dem Marketplace von [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) oder zieh die `.mcpb` in *MCP → Erweiterung installieren*.

### Codex (OpenAI)

**Empfohlen — der Marketplace (erhält Updates):** *Plugins → Hinzufügen → Marketplace hinzufügen*, Quelle `jhonsu01/craft-marketplace`, Referenz `main`, dann **FigCraft Bridge** aus **Craft Bridges** installieren ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Neue Versionen kommen durch Aktualisieren des Marketplace. Oder das Zip hochladen (Codex speichert es in Ihrem Konto und lehnt ein neueres Zip mit demselben Namen ab):

1. Laden Sie `figcraft-mcp-server-<version>-codex.zip` aus dem [neuesten Release](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest) herunter.
2. In Codex: *Plugins → Hinzufügen → Neues Plugin*, das Zip wählen und auf **Plugin hinzufügen** klicken.
3. Codex startet den Server mit `node`, daher muss Node.js ≥ 20 im `PATH` liegen. Liegt FigCraft nicht an einem Standardort, setzen Sie `FIGCRAFT_DIR` oder `FIGCRAFT_CLI` als Systemumgebungsvariablen (Codex hat für lokale Plugins kein Einstellungsformular).

### DeepSeek Harness

1. *Plugins → Add plugin*, `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server` eingeben, auf **Install** und dann auf **Enable now** klicken.
2. Harness startet den Server mit seinem eigenen MCP-Client und `node` (Node.js ≥ 20 im `PATH`); die Werkzeuge erscheinen als `mcp__figcraft__<werkzeug>`, die Ausgabedateien als Karten, die sich in Harness öffnen.
3. Harness aktualisiert Plugins noch nicht selbst: Zum Aktualisieren das Plugin deinstallieren und mit derselben Adresse neu installieren.

### Claude Code / andere MCP-Clients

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

## Konfiguration

| Variable | Bedeutung |
| --- | --- |
| `FIGCRAFT_DIR` | FigCraft-Ordner, eine seiner ausführbaren Dateien, eine `.tar.gz`-Wurzel (mit `bin/`) oder `FigCraft.app`. Standard: automatische Erkennung |
| `FIGCRAFT_CLI` | Pfad zu `figcraft-cli` / `figcraft-cli.exe` (hat Vorrang vor `FIGCRAFT_DIR`) |
| `FIGCRAFT_APP` | Pfad der Desktop-App, wenn sie woanders liegt (z. B. ein Linux-AppImage) |
| `FIGCRAFT_MCP_TIMEOUT` | Maximale Sekunden pro Engine-Aufruf (Standard 3600) |

## Sicherheit

- Dateien werden **nie überschrieben**, außer mit `overwrite: true`: in Ordnern wird ein freier Name (`_2`) verwendet und ein vorhandener `output_path` ist ein Fehler. Eingaben werden nur gelesen; eine bearbeitete Datei wird nur als neue Kopie gespeichert (`_edited`).
- Alle Pfade müssen absolut sein. Die Engine läuft ohne Oberfläche, beschränkt auf einen privaten temporären Ordner pro Auftrag (Eingaben werden hineinkopiert, Ausgaben herausverschoben), und berührt nie die FigCraft-App.
- Alles läuft lokal ohne Netzwerkzugriff. Jeder Auftrag nutzt eine eigene Engine in einem temporären Ordner, der am Ende gelöscht wird.

## Entwicklung

```bash
npm run build       # TypeScript + Ein-Datei-Bundle (dist/bundle.cjs)
npm test            # Unit-Tests (Pfadlogik für Windows, macOS und Linux)
npm run test:e2e    # 27 End-to-End-Prüfungen über echtes MCP-stdio (synthetische Designs)
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # Plugin-Zip für Codex / DeepSeek Harness
```

Linux-Test in Docker (zuerst `figcraft-<version>-linux-x86_64.tar.gz` entpacken):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/pfad/zu/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Lizenz

Apache-2.0. FigCraft ist © seiner Autoren (Storytold), MIT oder Apache-2.0.
Dieses Projekt ist weder mit FigCraft noch mit Storytold verbunden oder von ihnen unterstützt. Figma ist eine Marke von Figma, Inc.
