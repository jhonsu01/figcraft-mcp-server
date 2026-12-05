import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { FigCraftSession, withSession } from '../engine.js';
import { READ, WRITE, collectInputs, errorResult, json, needDir, outputSchema, size, targetFor, withPreview } from './common.js';
import { AppSpec, Image, SaveBase, matcher } from './types.js';

/** What FigCraft opens (best effort for .fig, .sketch and .penpot, with warnings). */
export const OPENS = ['figcraft', 'json', 'fig', 'sketch', 'penpot', 'svg', 'png', 'jpg', 'jpeg', 'webp', 'gif'];
/** What a design can be saved as: the native file, or pictures / vectors / PDF of its frames. */
export const FORMATS = ['figcraft', 'png', 'jpg', 'svg', 'pdf', 'webp'] as const;
export type Format = (typeof FORMATS)[number];
const NODE_TYPES = ['frame', 'component', 'section', 'rectangle', 'ellipse', 'polygon', 'star', 'line', 'arrow', 'vector', 'text', 'slice'] as const;

export interface NodeSpec {
  type: (typeof NODE_TYPES)[number];
  name?: string;
  text?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  props?: Record<string, unknown>;
  path?: string;
  points?: number[][];
  closed?: boolean;
  children?: NodeSpec[];
}

export const nodeSchema: z.ZodType<NodeSpec> = z.lazy(() =>
  z.object({
    type: z.enum(NODE_TYPES).describe('Layer type; a component is a frame that instances copy.'),
    name: z.string().optional().describe('Layer name (used to refer to it later: parents, instances, edits).'),
    text: z.string().optional().describe('Text of a text layer.'),
    x: z.number().optional().describe('Relative to the parent frame (the page for top-level layers). Ignored inside auto layout.'),
    y: z.number().optional(),
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
    props: z
      .record(z.string(), z.any())
      .optional()
      .describe(
        'Any node.set property: fills ["#RRGGBB"], strokes, strokeWeight, cornerRadius, opacity, effects; auto layout: layout ' +
          '(horizontal|vertical|grid), gap, padding, mainAlign (min|center|max|spaceBetween), crossAlign (min|center|max), sizingH / ' +
          'sizingV (fixed|hug|fill); text: fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, textAlign, textCase.',
      ),
    path: z.string().optional().describe('Vector: SVG path data.'),
    points: z.array(z.array(z.number())).optional().describe('Vector: [[x, y], ...].'),
    closed: z.boolean().optional(),
    children: z.array(nodeSchema).max(500).optional().describe('Layers inside this one (frames, components, sections).'),
  }),
);

const instanceSchema = z.object({
  component: z.string().describe('Name of a component made in this design.'),
  parent: z.string().optional().describe('Name of the frame to put it in (default: the page).'),
  x: z.number().optional(),
  y: z.number().optional(),
  name: z.string().optional(),
  text: z.record(z.string(), z.string()).optional().describe('New text for text layers inside the copy, by layer name: {"Label": "Sign up"}.'),
  props: z.record(z.string(), z.any()).optional().describe('node.set properties of the copy (e.g. sizingH: "fill").'),
});

interface Layer {
  id: number;
  name: string;
  type: string;
  characters?: string;
  width?: number;
  height?: number;
  children?: Layer[];
}
interface Page {
  id: number;
  name: string;
  children?: Layer[];
}

/** Every page with its layer tree (ids, names, types, sizes, text). */
export async function tree(s: FigCraftSession, depth = 30): Promise<Page[]> {
  const doc = await s.json('inspect_document', { allPages: true, depth, fields: ['name', 'type', 'width', 'height', 'characters'], maxBytes: 4_000_000 });
  return (doc?.pages ?? []) as Page[];
}

function walk(layers: Layer[] | undefined, fn: (l: Layer) => void): void {
  for (const l of layers ?? []) {
    fn(l);
    walk(l.children, fn);
  }
}

/** A layer by id ("12") or name (the first one, pages in order, depth first). */
export async function findLayer(s: FigCraftSession, ref: string | number, pages?: Page[]): Promise<Layer> {
  const all = pages ?? (await tree(s));
  let hit: Layer | undefined;
  for (const p of all) walk(p.children, (l) => {
    if (!hit && (String(l.id) === String(ref) || l.name === ref)) hit = l;
  });
  if (!hit) throw new Error(`No layer named or numbered "${ref}".`);
  return hit;
}

/** Top-level frames, components and sections of every page: what gets exported one file each. */
export function topFrames(pages: Page[]): { page: string; id: number; name: string; width?: number; height?: number }[] {
  return pages.flatMap((p) =>
    (p.children ?? []).filter((l) => ['FRAME', 'COMPONENT', 'COMPONENT_SET', 'SECTION', 'INSTANCE'].includes(l.type)).map((l) => ({ page: p.name, id: l.id, name: l.name, width: l.width, height: l.height })),
  );
}

function safeName(n: string): string {
  return n.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'frame';
}

/**
 * Save the design once per format: figcraft as one file; pictures, vectors and PDF one file per top-level frame
 * (<stem>_<frame>.<ext>) when there are several, else one file.
 */
export async function saveAll(s: FigCraftSession, base: SaveBase, formats: string[], o: { scale?: number; frames?: string[] } = {}): Promise<unknown[]> {
  const out: unknown[] = [];
  s.overwrite = !!base.overwrite;
  const pages = await tree(s, 1);
  let frames = topFrames(pages);
  if (o.frames?.length) {
    frames = frames.filter((f) => o.frames!.includes(f.name) || o.frames!.includes(String(f.id)));
    if (!frames.length) throw new Error(`None of the frames ${o.frames.join(', ')} is a top-level frame.`);
  }
  const b = { ...base, exts: [...FORMATS] };
  for (const [i, f] of formats.entries()) {
    if (f === 'figcraft') {
      const p = targetFor(i, 'figcraft', b);
      await s.json('save_file', { path: p });
      out.push({ path: p, format: f, bytes: size(p) });
      continue;
    }
    const scale = f === 'svg' || f === 'pdf' ? 1 : (o.scale ?? 2);
    if (frames.length <= 1) {
      const p = targetFor(i, f, b);
      await s.json('export', { format: f, path: p, ...(frames[0] ? { ids: [frames[0].id] } : {}), scale });
      out.push({ path: p, format: f, bytes: size(p) });
      continue;
    }
    const files: string[] = [];
    for (const fr of frames) {
      const p = targetFor(-1, f, { ...b, output_path: undefined }, `_${safeName(fr.name)}`);
      await s.json('export', { format: f, path: p, ids: [fr.id], scale });
      files.push(p);
    }
    out.push({ path: files[0], format: f, files, frames: frames.map((x) => x.name) });
  }
  return out;
}

export async function preview(s: FigCraftSession, ids?: number[], maxSize = 1200): Promise<Image | undefined> {
  const img = await s.image('screenshot', { maxSize, ...(ids?.length ? { ids } : {}) });
  return img ? { data: img.data, mimeType: img.mimeType } : undefined;
}

/** The design review (design.audit): score, counts and the first findings. */
async function audit(s: FigCraftSession, preset?: string): Promise<Record<string, unknown>> {
  const a = await s.cmd('design.audit', { scope: 'document', ...(preset ? { preset } : {}) });
  return {
    score: a?.score,
    counts: a?.counts,
    by_rule: a?.byRule,
    findings: (a?.findings ?? []).slice(0, 25).map((f: Record<string, unknown>) => ({ severity: f['severity'], rule: f['rule'], layer: f['path'], message: f['message'], fixable: f['fixable'] })),
  };
}

/** Make each top-level node (with its children), then the instances, resolving names to ids. */
async function build(s: FigCraftSession, nodes: NodeSpec[], instances: z.infer<typeof instanceSchema>[], parent?: number): Promise<{ made: number; ids: Record<string, number> }> {
  let made = 0;
  for (const n of nodes) {
    await s.json('create_node', { ...n, ...(parent ? { parent } : {}), select: false });
    made++;
  }
  const pages = await tree(s);
  const ids: Record<string, number> = {};
  for (const p of pages) walk(p.children, (l) => {
    if (l.name && !(l.name in ids)) ids[l.name] = l.id;
  });
  for (const inst of instances) {
    const comp = ids[inst.component];
    if (comp === undefined) throw new Error(`No component named "${inst.component}".`);
    const par = inst.parent ? ids[inst.parent] : parent;
    if (inst.parent && par === undefined) throw new Error(`No frame named "${inst.parent}".`);
    const r = await s.cmd('instance.create', { component: comp, ...(par ? { parent: par } : {}), ...(inst.x !== undefined ? { x: inst.x } : {}), ...(inst.y !== undefined ? { y: inst.y } : {}) });
    const id = r?.id ?? r?.ids?.[0];
    const props = { ...(inst.props ?? {}), ...(inst.name ? { name: inst.name } : {}) };
    if (Object.keys(props).length) await s.json('set_properties', { ids: [id], props });
    if (inst.text) {
      const node = await s.json('get_node', { id, depth: 20, fields: ['name', 'type'] });
      const texts: Layer[] = [];
      walk([node?.node ?? node], (l) => {
        if (l.type === 'TEXT') texts.push(l);
      });
      for (const [layer, value] of Object.entries(inst.text)) {
        const t = texts.find((x) => x.name === layer);
        if (!t) throw new Error(`The copy of "${inst.component}" has no text layer "${layer}" (it has: ${texts.map((x) => x.name).join(', ') || 'none'}).`);
        await s.json('set_properties', { ids: [t.id], props: { characters: value } });
      }
    }
    made++;
  }
  return { made, ids };
}

const formatsSchema = z.array(z.enum(FORMATS)).min(1).max(FORMATS.length);

const opSchema = z.object({
  op: z.enum(['set', 'text', 'replace_text', 'add', 'instance', 'delete', 'rename', 'fix_design']).describe(
    'set: node.set props on a layer; text: a text layer\'s new text; replace_text: find / replace in every text layer; add: new ' +
      'layers (node, inside parent); instance: a copy of a component; delete / rename a layer; fix_design: repair the fixable review findings.',
  ),
  target: z.string().optional().describe('Layer name or id (set, text, delete, rename).'),
  props: z.record(z.string(), z.any()).optional().describe('set: node.set properties.'),
  text: z.string().optional().describe('text: the new text.'),
  find: z.string().optional(),
  replace: z.string().optional(),
  name: z.string().optional().describe('rename: the new name.'),
  parent: z.string().optional().describe('add: the frame to put the node in (default: the page).'),
  node: nodeSchema.optional().describe('add: the layer to make (with children).'),
  instance: instanceSchema.optional(),
});

export function registerDesignTools(server: McpServer): void {
  server.registerTool(
    'create_design',
    {
      title: 'Create a design',
      description:
        'Design screens, web pages, components, banners, icons or social posts with FigCraft (a Figma-class interface design tool): ' +
        'frames with auto layout, text, rectangles, ellipses, vectors and components, then copies (instances) of the components with their ' +
        'own text. Saves the editable .figcraft and PNG / JPG / SVG / PDF / WEBP of each top-level frame, reviews the design (spacing, ' +
        'radii, type, colour, contrast; score out of 100) and returns a picture of the page.',
      inputSchema: {
        nodes: z.array(nodeSchema).min(1).max(200).describe('Top-level layers in order (usually frames with children).'),
        instances: z.array(instanceSchema).max(500).default([]).describe('Copies of components made in nodes, placed after them.'),
        page_name: z.string().optional(),
        background: z.string().optional().describe('Page background "#RRGGBB".'),
        formats: formatsSchema.default(['figcraft', 'png']),
        name: z.string().default('design').describe('File name without extension.'),
        scale: z.number().positive().max(8).default(2).describe('PNG / JPG / WEBP pixels per design unit.'),
        review: z.boolean().default(true).describe('Run the design review and report its score and findings.'),
        fix: z.boolean().default(false).describe('Repair the fixable review findings before saving.'),
        preview: z.boolean().default(true),
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const dir = needDir(args);
        return await withSession(async (s) => {
          if (args.page_name) await s.cmd('page.rename', { name: args.page_name });
          if (args.background) await s.cmd('page.setBackground', { color: args.background });
          const built = await build(s, args.nodes, args.instances);
          const fixed = args.fix ? await s.cmd('design.fix', { scope: 'document' }) : undefined;
          const review = args.review ? await audit(s).catch((e) => ({ error: String(e) })) : undefined;
          const outputs = await saveAll(s, { stemSource: path.join(dir, args.name), name: args.name, suffix: '', output_dir: dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, { scale: args.scale });
          const pages = await tree(s, 1);
          const img = args.preview ? await preview(s).catch(() => undefined) : undefined;
          return withPreview({ success: true, layers_made: built.made, frames: topFrames(pages), ...(fixed ? { fixed: { changed: fixed.changed, score: fixed.after?.score } } : {}), ...(review ? { review } : {}), outputs }, [img]);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'edit_design',
    {
      title: 'Edit a design',
      description:
        'Change an existing design (.figcraft, or .fig / .sketch / .penpot / .svg, imported best effort) and save a copy: set ' +
        'properties of layers by name or id, change texts, find and replace text, add layers or component copies, delete or rename ' +
        'layers, repair the review findings. The input file is never changed; the result goes next to it (suffix _edited) or to ' +
        'output_dir / output_path.',
      inputSchema: {
        input_path: z.string().describe('Absolute design file.'),
        operations: z.array(opSchema).min(1).max(2000),
        formats: formatsSchema.default(['figcraft', 'png']),
        suffix: z.string().default('_edited'),
        scale: z.number().positive().max(8).default(2),
        preview: z.boolean().default(true),
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return await withSession(async (s) => {
          await openDesign(s, file);
          const done: Record<string, unknown>[] = [];
          for (const [i, op] of args.operations.entries()) {
            const need = <T>(v: T | undefined, what: string): T => {
              if (v === undefined) throw new Error(`operation ${i} (${op.op}) needs ${what}.`);
              return v;
            };
            if (op.op === 'set') {
              const l = await findLayer(s, need(op.target, 'target'));
              await s.json('set_properties', { ids: [l.id], props: need(op.props, 'props') });
              done.push({ op: op.op, layer: l.name });
            } else if (op.op === 'text') {
              const l = await findLayer(s, need(op.target, 'target'));
              if (l.type !== 'TEXT') throw new Error(`operation ${i}: "${l.name}" is not a text layer.`);
              await s.json('set_properties', { ids: [l.id], props: { characters: need(op.text, 'text') } });
              done.push({ op: op.op, layer: l.name });
            } else if (op.op === 'replace_text') {
              const r = await s.cmd('edit.findReplace', { find: need(op.find, 'find'), replace: op.replace ?? '', select: false });
              done.push({ op: op.op, result: r });
            } else if (op.op === 'add') {
              const parent = op.parent ? (await findLayer(s, op.parent)).id : undefined;
              await build(s, [need(op.node, 'node')], [], parent);
              done.push({ op: op.op, layer: op.node?.name ?? op.node?.type });
            } else if (op.op === 'instance') {
              await build(s, [], [need(op.instance, 'instance')]);
              done.push({ op: op.op, component: op.instance?.component });
            } else if (op.op === 'delete') {
              const l = await findLayer(s, need(op.target, 'target'));
              await s.cmd('edit.delete', { ids: [l.id] });
              done.push({ op: op.op, layer: l.name });
            } else if (op.op === 'rename') {
              const l = await findLayer(s, need(op.target, 'target'));
              await s.json('set_properties', { ids: [l.id], props: { name: need(op.name, 'name') } });
              done.push({ op: op.op, layer: l.name, name: op.name });
            } else {
              const r = await s.cmd('design.fix', { scope: 'document' });
              done.push({ op: op.op, changed: r?.changed, score_before: r?.before?.score, score_after: r?.after?.score });
            }
          }
          const outputs = await saveAll(s, { stemSource: file, suffix: args.suffix, output_dir: args.output_dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, { scale: args.scale });
          const img = args.preview ? await preview(s).catch(() => undefined) : undefined;
          return withPreview({ success: true, input: file, operations: done, outputs }, [img]);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'export_design',
    {
      title: 'Export / convert designs',
      description:
        'Export the frames of one or many designs as PNG, JPG, SVG, PDF or WEBP (one file per top-level frame), or convert .fig / ' +
        '.sketch / .penpot / .svg files to editable .figcraft. Inputs are never changed; outputs go next to each input or into output_dir.',
      inputSchema: {
        input_paths: z.array(z.string()).max(200).default([]),
        input_dir: z.string().optional().describe('Every design file directly in this folder.'),
        formats: formatsSchema.default(['png']),
        frames: z.array(z.string()).max(500).optional().describe('Only these top-level frames (names or ids).'),
        scale: z.number().positive().max(8).default(2),
        output_dir: z.string().optional(),
        overwrite: z.boolean().default(false),
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const files = collectInputs(args.input_paths, args.input_dir, OPENS.filter((e) => !['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(e)));
        const results: unknown[] = [];
        for (const file of files) {
          try {
            const outputs = await withSession(async (s) => {
              await openDesign(s, file);
              return saveAll(s, { stemSource: file, suffix: '', output_dir: args.output_dir, overwrite: args.overwrite }, args.formats, { scale: args.scale, frames: args.frames });
            });
            results.push({ input: file, success: true, outputs });
          } catch (e) {
            results.push({ input: file, success: false, error: e instanceof Error ? e.message : String(e) });
          }
        }
        const ok = results.filter((r) => (r as { success: boolean }).success).length;
        return json({ success: ok === files.length, succeeded: ok, failed: files.length - ok, results }, ok === 0);
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'review_design',
    {
      title: 'Review a design',
      description:
        "FigCraft's design review of a file: spacing off the grid, radii off the scale, type sizes and weights, colour and contrast " +
        '(accessibility), copy and naming, with a score out of 100 and severities. With fix=true the fixable findings are repaired ' +
        'and a copy is saved (suffix _fixed).',
      inputSchema: {
        input_path: z.string(),
        preset: z.enum(['recommended', 'strict', 'accessibility']).optional(),
        fix: z.boolean().default(false),
        formats: formatsSchema.default(['figcraft']).describe('Formats of the fixed copy (with fix=true).'),
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return await withSession(async (s) => {
          await openDesign(s, file);
          const before = await audit(s, args.preset);
          if (!args.fix) return json({ success: true, input: file, review: before });
          const fixed = await s.cmd('design.fix', { scope: 'document', ...(args.preset ? { preset: args.preset } : {}) });
          const after = await audit(s, args.preset);
          const outputs = await saveAll(s, { stemSource: file, suffix: '_fixed', output_dir: args.output_dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats);
          return json({ success: true, input: file, review: before, changed: fixed?.changed, after, outputs });
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'get_design_info',
    {
      title: 'Design info',
      description:
        'What a design holds: pages and their top-level frames with sizes, the layer tree (names, types, text), components with ' +
        'their instance counts, styles, variables and the fonts used (and whether they are installed). Read only.',
      inputSchema: {
        input_path: z.string(),
        depth: z.number().int().min(1).max(30).default(3).describe('How deep the layer tree goes.'),
      },
      annotations: READ,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return json(
          await withSession(async (s) => {
            const opened = await openDesign(s, file);
            const pages = await tree(s, args.depth);
            const doc = await s.json('inspect_document', { depth: 0 });
            const components = await s.cmd('component.list').catch(() => undefined);
            const fonts = await s.cmd('file.fontReport').catch(() => undefined);
            let layers = 0;
            for (const p of pages) walk(p.children, () => layers++);
            return { success: true, input: file, name: doc?.name, warnings: opened?.warnings, pages: pages.map((p) => ({ id: p.id, name: p.name })), frames: topFrames(pages), layers, tree: pages, components, styles: doc?.styles, variables: doc?.variables, images: doc?.images, fonts };
          }),
        );
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'render_design',
    {
      title: 'Render frames',
      description: 'Pictures of a design to look at it: the whole page or given frames / layers (up to 4 images), optionally saved as PNG files.',
      inputSchema: {
        input_path: z.string(),
        frames: z.array(z.string()).max(4).optional().describe('Frames or layers (names or ids); default: the first page.'),
        max_size: z.number().int().min(64).max(4096).default(1200),
        save: z.boolean().default(false),
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return await withSession(async (s) => {
          await openDesign(s, file);
          const targets = args.frames?.length ? await Promise.all(args.frames.map((f) => findLayer(s, f))) : [undefined];
          const imgs: (Image | undefined)[] = [];
          const files: string[] = [];
          for (const [i, t] of targets.entries()) {
            const img = await preview(s, t ? [t.id] : undefined, args.max_size);
            imgs.push(img);
            if (args.save && img) {
              const p = targetFor(-1, 'png', { stemSource: file, suffix: '', exts: [...FORMATS], output_dir: args.output_dir, overwrite: args.overwrite }, `_${safeName(t?.name ?? 'page')}${targets.length > 1 ? '' : ''}`);
              await s.json('export', { format: 'png', path: p, ...(t ? { ids: [t.id] } : {}), scale: 2 });
              files.push(p);
            }
            void i;
          }
          return withPreview({ success: true, input: file, rendered: targets.map((t) => t?.name ?? 'page'), ...(files.length ? { files } : {}) }, imgs);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );
}

/** Open a design file (the engine makes it the active document). */
export async function openDesign(s: FigCraftSession, file: string): Promise<{ warnings?: string[] } | undefined> {
  const r = await s.json('open_file', { path: file });
  return { warnings: r?.opened?.warnings };
}

let commandCache: string | undefined;

export const SPEC: AppSpec = {
  catalogTitle: 'List commands, layer types, properties, formats',
  catalogDescription:
    'What FigCraft can do: commands (every menu item, panel action and shortcut with its parameters, for run_figcraft_commands), ' +
    'layers (layer types), properties (what node.set takes) and formats.',
  catalogKinds: ['commands', 'layers', 'properties', 'formats'],
  async catalog(kind, filter) {
    if (kind === 'formats') return { open: OPENS, save: FORMATS };
    if (kind === 'layers') return { types: NODE_TYPES, instances: 'instances: copies of components (create_design instances)' };
    return withSession(async (s) => {
      if (kind === 'properties') {
        const r = await s.json('list_commands', { filter: 'node.set' });
        return { node_set: r?.text ?? r };
      }
      if (!commandCache || !filter) commandCache = undefined;
      const r = await s.json('list_commands', filter ? { filter } : {});
      const text: string = r?.text ?? JSON.stringify(r);
      const lines = text.split('\n').filter((l) => /^\S+\*? — /.test(l));
      const m = matcher(filter);
      const list = lines.filter((l) => m(l)).map((l) => {
        const [id, rest] = l.split(' — ');
        return { id: id.replace(/\*$/, ''), undoable: id.endsWith('*'), doc: rest };
      });
      return { count: list.length, commands: list.slice(0, 300), truncated: list.length > 300 };
    });
  },
  runDescription:
    'Advanced: run any FigCraft commands in order (node.*, page.*, component.*, instance.*, style.*, variable.*, align.*, ' +
    'layout.*, text.*, design.*, export.*...) plus the engine tools create_node / set_properties / inspect_document / get_node / ' +
    'select / export / screenshot / design_context (step id = the tool name), on a new or an opened design, then save. Parameters ' +
    'can use "$steps[N].field" for a value returned by step N (0-based), e.g. "$steps[0].id".',
  formats: [...FORMATS],
  opens: OPENS,
  engineTools: new Set(['create_node', 'set_properties', 'inspect_document', 'get_node', 'select', 'export', 'screenshot', 'design_context', 'component_mappings', 'undo', 'redo', 'batch']),
  open: async (s, file) => void (await openDesign(s, file)),
  start: async () => undefined,
  save: (s, base, formats) => saveAll(s, base, formats),
  preview: (s) => preview(s),
  statusDescription: 'Check the FigCraft installation: platform, executables, version, engine commands, formats, whether the app is running.',
  async status(s) {
    const r = await s.json('list_commands', {});
    const text: string = r?.text ?? '';
    return { commands: text.split('\n').filter((l) => /^\S+\*? — /.test(l)).length };
  },
};

export const registerAppTools = registerDesignTools;

export const INSTRUCTIONS =
  'Designs screens, web pages, components, banners and icons with the engine of the locally installed FigCraft (Windows, macOS, ' +
  'Linux), an open-source Figma-class interface design tool: frames with auto layout (layout, gap, padding, sizingH / sizingV), ' +
  'text, shapes, vectors and components with copies (instances) that keep following their main component; edits of existing ' +
  '.figcraft files (and .fig, .sketch, .penpot, .svg imported best effort); export of each top-level frame as PNG, JPG, SVG, PDF or ' +
  'WEBP; the design review (spacing, radii, type, colour, contrast, naming; score out of 100) and its automatic fixes. Coordinates ' +
  'are design units (1 unit = 1 px at 100 %), x right and y down, relative to the parent frame. Colours are "#RRGGBB". Build repeated ' +
  'UI (buttons, inputs, cards) as one component and place instances of it. All paths must be absolute; inputs are only read; files ' +
  'are never overwritten unless overwrite is true. The engine runs headless and never touches the FigCraft app. ' +
  'list_figcraft_catalog lists the commands and properties; run_figcraft_commands runs any engine command.';
