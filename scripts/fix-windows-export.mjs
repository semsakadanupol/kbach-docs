// Runs after `next build`. Fixes a Next.js bug on Windows.
//
// The static export should write each page's prefetch files under one flat name
// (/installation/__next.!KGVuKQ.$d$slug.__PAGE__.txt). On Windows it writes them as folders
// instead, so every prefetch is a 404. This renames them back. Nothing to do on macOS or Linux.
// (next/dist/export/index.js: collectSegmentPaths uses path.relative, then
// convertSegmentPathToStaticExportFilename replaces only "/".)
import { readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const out = join(process.cwd(), 'out');
let moved = 0;

/** Every file under `dir`, as paths relative to it. */
function filesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesIn(join(dir, e.name)).map((f) => join(e.name, f)) : [e.name]));
}

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      for (const file of filesIn(path)) {
        renameSync(join(path, file), join(dir, entry.name + '.' + file.split(sep).join('.')));
        moved++;
      }
      rmSync(path, { recursive: true });
    } else {
      walk(path);
    }
  }
}

if (statSync(out, { throwIfNoEntry: false })?.isDirectory()) {
  walk(out);
  if (moved) console.log('fix-windows-export: gave ' + moved + ' prefetch files in ' + relative(process.cwd(), out) + '/ their flat names');
}
