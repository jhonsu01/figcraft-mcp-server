# Changelog

## [1.0.1] - 2026-12-05
### Fixed
- `run_figcraft_commands`: a save or export command aimed at a file that already exists is refused unless `overwrite: true` (files written earlier in the same job can still be saved again). Folders are refused as command inputs.
- The render tool is marked as a tool that can write files (it saves PNG files when `save` is true).
- Input files given one by one are checked against the supported types too, not only the files found in a folder.
### Verified
- FigCraft 0.19.0 on Windows 11 and Debian 12 (Docker): 27/27 end-to-end checks each; 11 unit tests.

## [1.0.0] - 2026-12-05
### Added
- First release: 10 tools over FigCraft's headless engine (`figcraft-cli mcp`) for Windows, macOS and Linux: `create_design`, `edit_design`, `export_design`, `review_design`, `get_design_info`, `render_design`, `list_figcraft_catalog`, `run_figcraft_commands`, `open_in_figcraft`, `get_figcraft_status`.
- **Create** screens, web pages, banners and icons from a tree of layers: frames with auto layout (direction, gap, padding, alignment, hug / fill sizing), text with fonts and weights, rectangles, ellipses, polygons, stars, lines and vectors, and components with copies (instances) that keep following them and carry their own text.
- **Edit** existing .figcraft files (and .fig, .sketch, .penpot or .svg, imported best effort): set properties of layers by name, change texts, find and replace, add layers or component copies, delete or rename layers.
- **Review** every design: spacing, radii, type, colour, contrast and naming, with a score out of 100 and automatic fixes.
- **Export** each top-level frame as PNG, JPG, SVG, PDF or WEBP, convert imported files to editable .figcraft, and look at frames as pictures.
- Every job runs a fresh engine confined to its own temporary folder: the files it reads are copied in, the files it writes are moved to where they were asked for, and inputs are never changed. Outputs never replace existing files unless `overwrite: true`.
- FigCraft is found in the standard install folders, including `C:\Program Files\ArtCraft\FigCraft` (ArtCraft Launcher), or through `FIGCRAFT_DIR` / `FIGCRAFT_CLI`.
### Verified
- FigCraft 0.19.0 on Windows 11 and Debian 12 (Docker): 23/23 end-to-end checks each; 11 unit tests.
