<p align="center"><img src="icon.png" width="120" alt="Ícone do FigCraft Bridge"></p>

<h1 align="center">FigCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <b>Português</b> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deixe o Claude desenhar interfaces com o <b>FigCraft</b> instalado no seu computador — <b>Windows, macOS e Linux</b>:<br>
  telas, páginas web e componentes com layout automático, uma revisão de design com correções, e PNG, JPG, SVG, PDF e WEBP de cada frame.
</p>

---

## Por quê

[FigCraft](https://github.com/storytold/figcraft) é uma ferramenta de design de interfaces de código aberto no estilo do Figma, com uma CLI sem interface (`figcraft-cli`), cada ação do menu como comando e um modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) a transforma em **ferramentas de arquivo de entrada / arquivo de saída** para o Claude, para você pedir coisas como:

> *"Desenhe uma tela de login para celular com um componente de botão e exporte em PNG e SVG."*
> *"Mude o título deste design para 'Olá' e deixe o fundo creme."*
> *"Revise este design e corrija o espaçamento, os raios e o contraste."*
> *"Exporte cada frame deste arquivo .fig como PNG em 2x."*

Irmão de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [anicraft-mcp-server](https://github.com/jhonsu01/anicraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) e [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Pacote do FigCraft a instalar | Onde o servidor o encontra (sem configuração) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portátil | `C:\Program Files\FigCraft`, `C:\Program Files\ArtCraft\FigCraft`, `%LOCALAPPDATA%\Programs\FigCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/figcraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sem interface) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (o app) **mais** `figcraft-cli-<versão>-macos-universal.zip` | `/Applications/FigCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Suportado, ainda não testado em um Mac |

Todos os downloads: [versões do FigCraft](https://github.com/storytold/figcraft/releases) (também há um tar.gz para FreeBSD; aponte `FIGCRAFT_DIR` para ele). Em qualquer outro lugar: defina `FIGCRAFT_DIR` (pasta, raiz do `.tar.gz` ou `FigCraft.app`) ou `FIGCRAFT_CLI`.

- **macOS:** o DMG contém só o app. Descompacte o zip separado do `figcraft-cli` e mova `figcraft-cli` para `/usr/local/bin` (ou aponte `FIGCRAFT_CLI` para ele). A primeira execução verifica online a notarização da Apple.
- **Linux:** o AppImage e o Flatpak contêm só o app, não o `figcraft-cli`; use o deb, o rpm ou o tar.gz. Para um app AppImage, defina `FIGCRAFT_APP` para que `open_in_figcraft` possa abri-lo. Em um servidor sem GPU, a configuração verificada usou `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`.

## Como funciona

| Parte | O que é |
| --- | --- |
| **Motor do FigCraft** (`figcraft-cli mcp --headless`) | O próprio motor do FigCraft: camadas, layout automático, componentes e instâncias, a revisão de design e os exportadores PNG / SVG / PDF. Iniciado do zero a cada trabalho, confinado a uma pasta temporária privada, e nunca toca no app FigCraft. |
| **Servidor MCP** (Node.js) | 10 ferramentas de alto nível. Monta um design a partir de uma árvore de camadas, coloca cópias de componentes com texto próprio, salva um arquivo por frame principal, revisa o resultado e devolve uma imagem da página. |

## Ferramentas

| Ferramenta | O que faz |
| --- | --- |
| `create_design` | Um design a partir de uma árvore de camadas: frames com layout automático, texto, formas, vetores, componentes e cópias com texto próprio; salvo como .figcraft e PNG / JPG / SVG / PDF / WEBP por frame, com a nota da revisão |
| `edit_design` | Altera um design pelo nome das camadas: propriedades, textos, localizar e substituir, novas camadas ou cópias, excluir ou renomear; salvo como cópia |
| `export_design` | Designs (também .fig, .sketch, .penpot, .svg) → PNG, JPG, SVG, PDF, WEBP por frame, ou .figcraft editável |
| `review_design` | Problemas de espaçamento, raios, tipografia, cor, contraste e nomes com nota de 0 a 100; correções automáticas opcionais |
| `get_design_info` | Páginas, frames, a árvore de camadas, componentes com suas cópias, estilos, variáveis e fontes |
| `render_design` | Imagens de uma página ou de frames específicos |
| `list_figcraft_catalog` | Comandos do motor, tipos de camada, propriedades e formatos |
| `run_figcraft_commands` | Qualquer comando do motor mais `create_node`, `set_properties`, `export`, `screenshot`... em uma sessão (referências `$steps[N].campo`), depois salvar |
| `open_in_figcraft` | Abre designs no app FigCraft |
| `get_figcraft_status` | Plataforma, instalação, versão e comandos |

| | |
| --- | --- |
| **Lê** | .figcraft, JSON do FigCraft / REST, .fig, .sketch, .penpot (melhor esforço), .svg, imagens |
| **Escreve** | .figcraft, PNG, JPG, SVG, PDF, WEBP |

As coordenadas são unidades de design (1 unidade = 1 px a 100 %), x para a direita e y para baixo, relativas ao frame pai. As cores são `"#RRGGBB"`.

## Exemplo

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

- **FigCraft** com `figcraft-cli` (testado com **0.19.0**); veja [Plataformas](#plataformas)
- Node.js ≥ 20 (incluído no Claude Desktop para instalações `.mcpb`)

## Instalação

### Claude Desktop (recomendado, todas as plataformas)

1. Baixe `figcraft-mcp-server.mcpb` da [versão mais recente](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. Dê um clique duplo (ou arraste para o Claude Desktop → *Configurações → Extensões*) e clique em **Instalar**.
3. Opcional: se o FigCraft não estiver em um local padrão, informe a pasta dele ou o caminho do `figcraft-cli` nas configurações da extensão.

### Claude Code e Cowork (plugin)

Adicione o marketplace `jhonsu01/sunsam-plugins` (no Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; no app do Claude: *Plugins → Adicionar → Adicionar marketplace*) e instale **figcraft-bridge**.

### Sunsam Code

Instale o **FigCraft Bridge** pelo marketplace do [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou solte o `.mcpb` em *MCP → Instalar extensão*.

### Codex (OpenAI)

**Recomendado — o marketplace (recebe atualizações):** *Plugins → Adicionar → Adicionar marketplace*, origem `jhonsu01/craft-marketplace`, referência `main`, e instale o **FigCraft Bridge** em **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). As novas versões chegam ao atualizar o marketplace. Ou envie o zip (o Codex o guarda na sua conta e recusa um zip mais novo com o mesmo nome):

1. Baixe `figcraft-mcp-server-<versão>-codex.zip` da [versão mais recente](https://github.com/jhonsu01/figcraft-mcp-server/releases/latest).
2. No Codex: *Plugins → Adicionar → Novo plugin*, escolha o zip e clique em **Adicionar plugin**.
3. O Codex inicia o servidor com `node`, então o Node.js ≥ 20 precisa estar no `PATH`. Se o FigCraft não estiver em um local padrão, defina `FIGCRAFT_DIR` ou `FIGCRAFT_CLI` como variáveis de ambiente do sistema (o Codex não tem formulário de configuração para plugins locais).

### DeepSeek Harness

1. *Plugins → Add plugin*, digite `github:jhonsu01/craft-marketplace#path:/plugins/figcraft-mcp-server` e clique em **Install** e depois em **Enable now**.
2. O Harness inicia o servidor com seu próprio cliente MCP e `node` (Node.js ≥ 20 no `PATH`); as ferramentas aparecem como `mcp__figcraft__<ferramenta>` e os arquivos de saída como cartões que abrem no Harness.
3. O Harness ainda não atualiza plugins sozinho: para atualizar, desinstale o plugin e instale-o de novo com o mesmo endereço.

### Claude Code / outros clientes MCP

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

## Configuração

| Variável | Significado |
| --- | --- |
| `FIGCRAFT_DIR` | Pasta do FigCraft, um de seus executáveis, a raiz de um `.tar.gz` (com `bin/`) ou `FigCraft.app`. Padrão: detecção automática |
| `FIGCRAFT_CLI` | Caminho do `figcraft-cli` / `figcraft-cli.exe` (tem prioridade sobre `FIGCRAFT_DIR`) |
| `FIGCRAFT_APP` | Caminho do app de desktop quando ele está em outro lugar (ex.: um AppImage no Linux) |
| `FIGCRAFT_MCP_TIMEOUT` | Máximo de segundos por chamada ao motor (padrão 3600) |

## Segurança

- Os arquivos **nunca são sobrescritos** sem `overwrite: true`: em pastas é usado um nome livre (`_2`) e um `output_path` existente é um erro. As entradas são apenas lidas; um arquivo editado é salvo só como nova cópia (`_edited`).
- Todos os caminhos devem ser absolutos. O motor roda sem interface, confinado a uma pasta temporária privada em cada trabalho (as entradas são copiadas para dentro e as saídas movidas para fora), e nunca toca no app FigCraft.
- Tudo roda localmente, sem acesso à rede. Cada tarefa usa um motor privado em uma pasta temporária que é apagada no final.

## Desenvolvimento

```bash
npm run build       # TypeScript + bundle de arquivo único (dist/bundle.cjs)
npm test            # testes unitários (lógica de caminhos de Windows, macOS e Linux)
npm run test:e2e    # 27 verificações de ponta a ponta via MCP stdio real (designs sintéticos)
npm run pack:mcpb   # figcraft-mcp-server.mcpb
npm run pack:codex  # zip do plugin para Codex / DeepSeek Harness
```

Teste de Linux no Docker (descompacte antes `figcraft-<versão>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/caminho/para/figcraft-0.19.0-linux-x86_64:/opt/figcraft:ro" -e FIGCRAFT_DIR=/opt/figcraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig && node scripts/e2e.mjs"
```

## Licença

Apache-2.0. O FigCraft é © de seus autores (Storytold), MIT ou Apache-2.0.
Este projeto não é afiliado nem endossado pelo FigCraft ou pela Storytold. Figma é uma marca da Figma, Inc.
