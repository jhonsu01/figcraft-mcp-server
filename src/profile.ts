/** How this connector talks to the FigCraft engine (`figcraft-cli mcp`). */
export interface Profile {
  /** Arguments of `figcraft-cli` for a headless MCP session confined to `dir` (its only read and write root). */
  mcpArgs(dir: string): string[];
  /** The engine tool that runs one command, and the key of the command id in its arguments. */
  commandTool: string;
  commandKey: string;
  /** The engine takes file paths relative to its root instead of absolute ones. */
  relativePaths: boolean;
  /** Tool or command names whose path parameter is a file they write. */
  writes: RegExp;
  /** Inputs whose folder siblings come along (files a model or package refers to). */
  siblings?: RegExp;
  /** A command result as the engine wraps it. */
  unwrap?(v: unknown): unknown;
  repository: string;
  releases: string;
}

export const PROFILE: Profile = {
  mcpArgs: (dir) => ['mcp', '--headless', '--automation-read-root', dir, '--automation-write-root', dir],
  commandTool: 'run_command',
  commandKey: 'command',
  relativePaths: false,
  writes: /save|export/i,
  siblings: undefined,
  
  repository: 'https://github.com/storytold/figcraft',
  releases: 'https://github.com/storytold/figcraft/releases',
};
