// End-to-end test over real MCP stdio against dist/bundle.cjs (what the .mcpb runs).
// Needs FigCraft installed. Usage: npm run build && npm run test:e2e
// E2E_BUNDLE=<path to bundle.cjs> tests another build (e.g. the contents of an unpacked .mcpb).
// Writes its own synthetic inputs into a temp folder whose name has spaces and accents (no personal files).
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { deflateSync } from 'zlib';

const out = mkdtempSync(join(tmpdir(), 'fg-e2e-'));
const src = join(out, 'Archivos ñandú (prueba)');
mkdirSync(src, { recursive: true });

// --- tiny PNG writer
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(path, w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b] = pixel(x, y);
    const o = y * (w * 3 + 1) + 1 + x * 3;
    raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

const bundle = process.env.E2E_BUNDLE || fileURLToPath(new URL('../dist/bundle.cjs', import.meta.url));
const client = new Client({ name: 'figcraft-e2e', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [bundle], stderr: 'inherit' }));

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? '  OK ' : '  FAIL'} ${label}`);
  if (!ok) failures++;
};
async function call(name, args = {}) {
  const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 900_000 });
  const text = r.content.find((c) => c.type === 'text')?.text ?? '{}';
  const images = r.content.filter((c) => c.type === 'image').length;
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text, error: text };
  }
  if (r.isError) console.log(`     ! ${name}: ${String(body.error ?? text).slice(0, 300)}`);
  return { body, images, isError: !!r.isError };
}
const exists = (p) => !!p && existsSync(p) && statSync(p).size > 0;
const t0 = Date.now();

const listed = (await client.listTools()).tools;
const tools = listed.map((t) => t.name).sort();
console.log(`bundle: ${bundle}\nout: ${out}\ntools (${tools.length}): ${tools.join(', ')}`);
check(tools.length === 10, '10 tools');
check(!JSON.stringify(listed).includes('"items":['), 'no JSON Schema tuples (Z.ai/GLM error 1210)');
const st = await call('get_figcraft_status');
check(st.body.ready && /figcraft/i.test(st.body.version ?? ''), `status: ${st.body.version}`);
const cat = await call('list_figcraft_catalog', { kind: 'formats' });
check(cat.body.success, 'catalog formats');

// create_design: a login screen with a button component and two copies of it with their own label
const created = await call('create_design', {
  name: 'Pantalla ñandú',
  page_name: 'App',
  background: '#EEF2F7',
  nodes: [
    { type: 'component', name: 'Button', x: 500, y: 0, width: 200, height: 48, props: { fills: ['#4F46E5'], cornerRadius: 12, layout: 'horizontal', mainAlign: 'center', crossAlign: 'center' },
      children: [{ type: 'text', name: 'Label', text: 'Button', props: { fontSize: 16, fontWeight: 600, fills: ['#FFFFFF'] } }] },
    { type: 'frame', name: 'Login', x: 0, y: 0, width: 390, height: 600, props: { fills: ['#FFFFFF'], layout: 'vertical', gap: 16, padding: 32 },
      children: [
        { type: 'text', name: 'Title', text: 'Bienvenida, Ñandú', props: { fontSize: 28, fontWeight: 600, fills: ['#111827'] } },
        { type: 'rectangle', name: 'Email', height: 48, props: { fills: ['#F3F4F6'], cornerRadius: 12, sizingH: 'fill' } },
      ] },
  ],
  instances: [
    { component: 'Button', parent: 'Login', name: 'Sign in', text: { Label: 'Entrar' }, props: { sizingH: 'fill' } },
    { component: 'Button', parent: 'Login', name: 'Sign up', text: { Label: 'Crear cuenta' }, props: { sizingH: 'fill' } },
  ],
  formats: ['figcraft', 'png', 'svg', 'pdf'],
  output_dir: src,
});
const outs = Object.fromEntries((created.body.outputs ?? []).map((o) => [o.format, o]));
check(!created.isError && exists(outs.figcraft?.path), `create_design: .figcraft (${created.body.layers_made} layers)`);
check(outs.png?.files?.length === 2 && outs.png.files.every(exists) && outs.png.files.some((f) => /_Login\.png$/.test(f)), `one PNG per top-level frame: ${(outs.png?.files ?? []).map((f) => f.split(/[\\/]/).pop()).join(', ')}`);
check(exists(outs.svg?.files?.[0]) && exists(outs.pdf?.files?.[0]), 'SVG and PDF too');
check(created.images === 1, 'a preview picture');
check(typeof created.body.review?.score === 'number', `design review: score ${created.body.review?.score}`);
check(typeof created.body.files_markdown === 'string' && created.body.files_markdown.includes('file:///'), 'files_markdown links');
const fig = outs.figcraft?.path;

// info: the copies carry their own labels and follow the component
const info = await call('get_design_info', { input_path: fig, depth: 6 });
const flat = JSON.stringify(info.body.tree ?? []);
check(info.body.frames?.length === 2 && flat.includes('Entrar') && flat.includes('Crear cuenta'), `info: frames ${info.body.frames?.map((f) => f.name).join(', ')}, labels of the copies`);
check(Array.isArray(info.body.components) ? info.body.components.some((c) => c.name === 'Button' && c.instances >= 2) : JSON.stringify(info.body.components).includes('Button'), 'component listed with its copies');

// edit: change a text, recolour, replace text, add a layer, delete one; the input stays the same
const before = readFileSync(fig);
const edited = await call('edit_design', {
  input_path: fig,
  operations: [
    { op: 'text', target: 'Title', text: 'Hola de nuevo' },
    { op: 'set', target: 'Login', props: { fills: ['#FFF7ED'] } },
    { op: 'replace_text', find: 'Crear cuenta', replace: 'Registrarse' },
    { op: 'add', parent: 'Login', node: { type: 'text', name: 'Footer', text: 'v1.0', props: { fontSize: 12, fills: ['#9CA3AF'] } } },
    { op: 'delete', target: 'Email' },
  ],
  formats: ['figcraft', 'png'],
});
const eouts = Object.fromEntries((edited.body.outputs ?? []).map((o) => [o.format, o]));
check(!edited.isError && /_edited\.figcraft$/.test(eouts.figcraft?.path ?? ''), 'edit_design: _edited copy');
const einfo = await call('get_design_info', { input_path: eouts.figcraft?.path, depth: 6 });
const ef = JSON.stringify(einfo.body.tree ?? []);
check(ef.includes('Hola de nuevo') && ef.includes('Registrarse') && ef.includes('Footer') && !ef.includes('"Email"'), 'edits are in the copy');
check(Buffer.compare(before, readFileSync(fig)) === 0, 'input left untouched');

// export / convert: SVG design → .figcraft + PNG; frames filter
const svg = join(src, 'logo.svg');
writeFileSync(svg, '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="24" fill="#0EA5E9"/><circle cx="60" cy="60" r="30" fill="#fff"/></svg>');
const conv = await call('export_design', { input_paths: [svg, fig], formats: ['figcraft', 'webp'], output_dir: join(out, 'convertidos') });
check(conv.body.succeeded === 2 && conv.body.results.every((r) => r.outputs.every((o) => exists(o.path))), `export_design: 2 files → figcraft + webp`);
const only = await call('export_design', { input_paths: [fig], formats: ['png'], frames: ['Login'], output_dir: join(out, 'solo') });
check(only.body.results?.[0]?.outputs?.[0]?.files === undefined && exists(only.body.results?.[0]?.outputs?.[0]?.path), 'frames filter: one file');
const again = await call('export_design', { input_paths: [fig], formats: ['png'], frames: ['Login'], output_dir: join(out, 'solo') });
check(/_2\.png$/.test(again.body.results?.[0]?.outputs?.[0]?.path ?? ''), 'existing output kept (writes _2)');

// review and fix
const rev = await call('review_design', { input_path: fig, fix: true });
check(rev.body.success && typeof rev.body.review?.score === 'number' && exists(rev.body.outputs?.[0]?.path), `review_design fix: ${rev.body.review?.score} → ${rev.body.after?.score}`);

// render
const ren = await call('render_design', { input_path: fig, frames: ['Login', 'Button'], save: true, output_dir: join(out, 'renders') });
check(ren.images === 2 && ren.body.files?.length === 2 && ren.body.files.every(exists), 'render_design: 2 pictures + PNG files');

// advanced: run commands on a new design and save
const run = await call('run_figcraft_commands', {
  steps: [
    { id: 'create_node', params: { type: 'frame', name: 'Card', width: 300, height: 200, props: { fills: ['#22C55E'], cornerRadius: 16 } } },
    { id: 'node.set', params: { ids: ['$steps[0].id'], props: { opacity: 0.8 } } },
  ],
  formats: ['figcraft', 'png'],
  name: 'tarjeta',
  output_dir: src,
});
check(run.body.success && run.body.completed === 2 && exists(run.body.outputs?.[0]?.path) && run.images === 1, 'run_figcraft_commands: 2 steps + save + preview');
const cmds = await call('list_figcraft_catalog', { kind: 'commands', filter: 'component' });
check(cmds.body.count > 3, `catalog commands "component": ${cmds.body.count}`);

// safety: no overwrite, absolute paths only, inputs untouched
const rel = await call('get_design_info', { input_path: 'relativo.figcraft' });
check(rel.isError && /absolute/i.test(JSON.stringify(rel.body)), 'relative paths rejected');

// a raw save onto an existing file needs overwrite; folders and other file types are refused
const victim = join(out, 'existente.png');
writeFileSync(victim, 'keep me');
const raw = await call('run_figcraft_commands', { steps: [{ id: 'create_node', params: { type: 'frame', name: 'X', width: 40, height: 40 } }, { id: 'export', params: { format: 'png', path: victim } }], preview: false });
check(!raw.body.success && /already exists/.test(JSON.stringify(raw.body)) && readFileSync(victim, 'utf8') === 'keep me', 'raw save onto an existing file refused without overwrite');
const raw2 = await call('run_figcraft_commands', { steps: [{ id: 'create_node', params: { type: 'frame', name: 'X', width: 40, height: 40 } }, { id: 'export', params: { format: 'png', path: victim } }], overwrite: true, preview: false });
check(raw2.body.success && readFileSync(victim, 'utf8') !== 'keep me', 'raw save replaces it with overwrite: true');
const rawDir = await call('run_figcraft_commands', { steps: [{ id: 'file.open', params: { path: out } }], preview: false });
check(!rawDir.body.success && /folder/.test(JSON.stringify(rawDir.body)), 'folders refused as command inputs');
writeFileSync(join(out, 'nota.txt'), 'x');
const wrongExt = await call('get_design_info', { input_path: join(out, 'nota.txt') });
check(wrongExt.isError && /Unsupported file type/.test(JSON.stringify(wrongExt.body)), 'files of other types refused');

await client.close();
console.log(failures === 0 ? `\nALL OK in ${((Date.now() - t0) / 1000).toFixed(1)} s (${out})` : `\n${failures} FAILED (${out})`);
process.exit(failures === 0 ? 0 : 1);
