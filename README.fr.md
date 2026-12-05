<p align="center"><img src="icon.png" width="120" alt="Icône de FigCraft Bridge"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <b>Français</b> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Laissez Claude concevoir des interfaces avec le <b>FigCraft</b> installé sur votre ordinateur — <b>Windows, macOS et Linux</b> :<br>
  écrans, pages web et composants avec mise en page automatique, une revue de design avec corrections, et PNG, JPG, SVG, PDF et WEBP de chaque cadre.
</p>

---

## Pourquoi

[FigCraft](https://github.com/storytold/figcraft) est un outil de conception d'interfaces open source dans l'esprit de Figma, avec une CLI sans interface (`figcraft-cli`), chaque action de menu sous forme de commande et un mode MCP. Ce serveur [Model Context Protocol](https://modelcontextprotocol.io) le transforme en **outils fichier en entrée / fichier en sortie** pour Claude, pour demander par exemple :

> *« Conçois un écran de connexion mobile avec un composant bouton et exporte-le en PNG et SVG. »*
> *« Change le titre de ce design en « Bonjour » et mets le fond en crème. »*
> *« Fais la revue de ce design et corrige l'espacement, les rayons et le contraste. »*
> *« Exporte chaque cadre de ce fichier .fig en PNG 2x. »*

Frère de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) et [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plateformes

| OS | Paquet FigCraft à installer | Où le serveur le trouve (sans configuration) | État |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portable | `C:\Program Files\FigCraft`, `C:\Program Files\ArtCraft\FigCraft`, `%LOCALAPPDATA%\Programs\FigCraft`, `PATH` | ✅ Vérifié (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/figcraft/bin`, `~/.local/bin`, `PATH` | ✅ Vérifié (Debian 12, sans interface) |
| **macOS** 11+ (Apple silicon et Intel) | `.dmg` (l'application) **plus** `figcraft-cli-<version>-macos-universal.zip` | `/Applications/FigCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Pris en charge, pas encore testé sur un Mac |

Tous les téléchargements : [versions de FigCraft](https://github.com/storytold/figcraft/releases) (il existe aussi un tar.gz pour FreeBSD ; pointez `FIGCRAFT_DIR` dessus). Ailleurs : définissez `FIGCRAFT_DIR` (dossier, racine du `.tar.gz` ou `FigCraft.app`) ou `FIGCRAFT_CLI`.

- **macOS :** le DMG ne contient que l'application. Décompressez le zip séparé de `figcraft-cli` et déplacez `figcraft-cli` vers `/usr/local/bin` (ou pointez `FIGCRAFT_CLI` dessus). Le premier lancement vérifie en ligne la notarisation d'Apple.
- **Linux :** l'AppImage et le Flatpak ne contiennent que l'application, pas `figcraft-cli` ; utilisez le deb, le rpm ou le tar.gz. Pour une application AppImage, définissez `FIGCRAFT_APP` pour que `open_in_figcraft` puisse la lancer. Sur un serveur sans GPU, la configuration vérifiée utilisait `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Fonctionnement

| Élément | Ce que c'est |
| --- | --- |
| **Moteur FigCraft** (`figcraft-cli mcp --headless`) | Le moteur de FigCraft lui-même : calques, mise en page automatique, composants et instances, la revue de design et les exports PNG / SVG / PDF. Lancé à neuf pour chaque tâche, confiné à un dossier temporaire privé, il ne touche jamais l'app FigCraft. |
| **Serveur MCP** (Node.js) | 10 outils de haut niveau. Construit un design à partir d'un arbre de calques, place des copies de composants avec leur propre texte, enregistre un fichier par cadre principal, fait la revue du résultat et renvoie une image de la page. |

## Outils

| Outil | Ce qu'il fait |
| --- | --- |
| `create_design` | Un design à partir d'un arbre de calques : cadres avec mise en page automatique, texte, formes, vecteurs, composants et leurs copies avec leur propre texte ; enregistré en .figcraft et PNG / JPG / SVG / PDF / WEBP par cadre, avec la note de la revue |
| `edit_design` | Modifie un design par nom de calque : propriétés, textes, rechercher-remplacer, nouveaux calques ou copies, suppression ou renommage ; enregistré en copie |
| `export_design` | Designs (aussi .fig, .sketch, .penpot, .svg) → PNG, JPG, SVG, PDF, WEBP par cadre, ou .figcraft modifiable |
| `review_design` | Problèmes d’espacement, de rayons, de typographie, de couleur, de contraste et de nommage avec une note sur 100 ; corrections automatiques en option |
| `get_design_info` | Pages, cadres, l'arbre des calques, composants et leurs copies, styles, variables et polices |
| `render_design` | Images d'une page ou de cadres donnés |
| `list_figcraft_catalog` | Commandes du moteur, types de calques, propriétés et formats |
| `run_figcraft_commands` | N'importe quelle commande du moteur plus `create_node`, `set_properties`, `export`, `screenshot`... dans une session (références `$steps[N].champ`), puis enregistrement |
| `open_in_figcraft` | Ouvre des designs dans l'app FigCraft |
| `get_figcraft_status` | Plateforme, installation, version et commandes |

| | |
| --- | --- |
| **Lit** | .figcraft, JSON FigCraft / REST, .fig, .sketch, .penpot (au mieux), .svg, images |
| **Écrit** | .figcraft, PNG, JPG, SVG, PDF, WEBP |

Les coordonnées sont des unités de design (1 unité = 1 px à 100 %), x vers la droite et y vers le bas, relatives au cadre parent. Les couleurs sont `"#RRGGBB"`.

## Exemple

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

## Prérequis

- **FigCraft** avec `figcraft-cli` (testé avec **0.19.0**) ; voir [Plateformes](#plateformes)
- Node.js ≥ 20 (fourni avec Claude Desktop pour les installations `.mcpb`)

## Installation

### Claude Desktop (recommandé, toutes plateformes)

1. Téléchargez `figcraft-mcp-server.mcpb` depuis la [dernière version](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. Double-cliquez dessus (ou glissez-le dans Claude Desktop → *Paramètres → Extensions*) et cliquez sur **Installer**.
3. Facultatif : si FigCraft n'est pas à un emplacement standard, indiquez son dossier ou le chemin de `figcraft-cli` dans les paramètres de l'extension.

### Claude Code et Cowork (plugin)

Ajoutez la marketplace `jhonsu01/sunsam-plugins` (dans Claude Code : `/plugin marketplace add jhonsu01/sunsam-plugins` ; dans l'app Claude : *Plugins → Ajouter → Ajouter une marketplace*) et installez **figcraft-bridge**.

### Sunsam Code

Installez **FigCraft Bridge** depuis la marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou déposez le `.mcpb` dans *MCP → Installer une extension*.

### Codex (OpenAI)

**Recommandé — le marketplace (reçoit les mises à jour) :** *Plugins → Ajouter → Ajouter un marketplace*, source `jhonsu01/craft-marketplace`, référence `main`, puis installez **FigCraft Bridge** depuis **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Les nouvelles versions arrivent en actualisant le marketplace. Ou envoyez le zip (Codex le garde dans votre compte et refuse un zip plus récent portant le même nom) :

1. Téléchargez `figcraft-mcp-server-<version>-codex.zip` depuis la [dernière version](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. Dans Codex : *Plugins → Ajouter → Nouveau plugin*, choisissez le zip et cliquez sur **Ajouter le plugin**.
3. Codex lance le serveur avec `node` : Node.js ≥ 20 doit donc être dans le `PATH`. Si FigCraft n'est pas à un emplacement standard, définissez `FIGCRAFT_DIR` ou `FIGCRAFT_CLI` comme variables d'environnement système (Codex n'a pas de formulaire de paramètres pour les plugins locaux).

### DeepSeek Harness

1. *Plugins → Add plugin*, saisissez `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server` puis cliquez sur **Install**, puis sur **Enable now**.
2. Harness lance le serveur avec son propre client MCP et `node` (Node.js ≥ 20 dans le `PATH`) ; les outils apparaissent sous la forme `mcp__figcraft__<outil>` et les fichiers produits comme des cartes qui s'ouvrent dans Harness.
3. Harness ne met pas encore les plugins à jour tout seul : pour mettre à jour, désinstallez le plugin puis réinstallez-le avec la même adresse.

### Claude Code / autres clients MCP

```bash
git clone https://github.com/jhonsu01/figcraft-mcp-server.git
cd figcraft-mcp-server
npm install
npm run build
```

Windows :

```bash
claude mcp add figcraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux :

```bash
claude mcp add figcraft -- node "$PWD/dist/bundle.cjs"
```

## Configuration

| Variable | Signification |
| --- | --- |
| `FIGCRAFT_DIR` | Dossier de FigCraft, l'un de ses exécutables, la racine d'un `.tar.gz` (avec `bin/`) ou `FigCraft.app`. Par défaut : détection automatique |
| `FIGCRAFT_CLI` | Chemin de `figcraft-cli` / `figcraft-cli.exe` (prioritaire sur `FIGCRAFT_DIR`) |
| `FIGCRAFT_APP` | Chemin de l'application de bureau si elle est ailleurs (par ex. une AppImage Linux) |
| `FIGCRAFT_MCP_TIMEOUT` | Nombre maximal de secondes par appel au moteur (3600 par défaut) |

## Sécurité

- Les fichiers ne sont **jamais écrasés** sans `overwrite: true` : dans un dossier, un nom libre (`_2`) est utilisé et un `output_path` existant est une erreur. Les entrées sont seulement lues ; un fichier modifié est enregistré uniquement comme nouvelle copie (`_edited`).
- Tous les chemins doivent être absolus. Le moteur tourne sans interface, confiné à un dossier temporaire privé pour chaque tâche (les entrées y sont copiées, les sorties en sont déplacées), et ne touche jamais l'app FigCraft.
- Tout s'exécute en local, sans accès réseau. Chaque tâche utilise un moteur privé dans un dossier temporaire supprimé à la fin.

## Développement

```bash
npm run build       # TypeScript + bundle en un seul fichier (dist/bundle.cjs)
npm test            # tests unitaires (logique des chemins Windows, macOS et Linux)
npm run test:e2e    # 23 vérifications de bout en bout via un vrai MCP stdio (designs synthétiques)
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # zip du plugin Codex / DeepSeek Harness
```

Test Linux dans Docker (décompressez d'abord `figcraft-<version>-linux-x86_64.tar.gz`) :

```bash
docker run --rm -v "$PWD:/work:ro" -v "/chemin/vers/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licence

Apache-2.0. FigCraft est © ses auteurs (Storytold), MIT ou Apache-2.0.
Ce projet n'est ni affilié ni approuvé par FigCraft ou Storytold. Figma est une marque de Figma, Inc.
