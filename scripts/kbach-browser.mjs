// Copies @kbach/browser's build (kbach.js and its .wasm) and @kbach/icons' kb-icons.js and kb-brands.js to
// public/kbach/, so the playground's HTML pages run the Kbach installed here (scripts/use-local-kbach.mjs), not whatever the CDN serves.
// Runs before `next dev` and `next build`; the folder is made, not kept (.gitignore).
//
// The preview frame has no origin of its own (sandboxed), so the .wasm is fetched cross-origin:
// the servers send it with Access-Control-Allow-Origin (next.config.ts, serve.mjs, vercel.json).
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const from = join(root, 'node_modules', '@kbach', 'browser', 'dist');
const to = join(root, 'public', 'kbach');
mkdirSync(to, { recursive: true });
for (const file of ['kbach.js', 'kbach_core_engine_bg.wasm']) copyFileSync(join(from, file), join(to, file));
const icons = join(root, 'node_modules', '@kbach', 'icons', 'dist');
for (const file of ['kb-icons.js', 'kb-brands.js']) copyFileSync(join(icons, file), join(to, file));
// What the playground's HTML editor suggests for <kb-icon> and <kb-brand>, as CodeMirror's
// extraTags: the names only, without the pictures VS Code shows.
const { tags } = JSON.parse(readFileSync(join(icons, 'html-data.json'), 'utf8'));
const extraTags = Object.fromEntries(
  tags.map((t) => [t.name, { attrs: Object.fromEntries(t.attributes.map((a) => [a.name, a.values?.map((v) => v.name) ?? null])) }]),
);
writeFileSync(join(to, 'html-tags.json'), JSON.stringify(extraTags));
