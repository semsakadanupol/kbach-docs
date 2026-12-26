// Reads the playground's examples from content/playground/. A design is a folder, with a folder in
// it for each kind of page it's made in:
//
//   <id>/kbach.config.js    its colors and names, the same for every kind (a kind's folder may
//                           have its own instead)
//   <id>/shared/            files every kind has: the data and the logic, in TypeScript with a
//                           JavaScript twin. Placed beside the page's script: src/lib/… in React,
//                           lib/… in the others (HTML gets only the JavaScript,
//                           and no React hooks)
//   <id>/html|react|native/ the project itself, with its example.json: name, hint, tags, and lang
//                           when it starts in TypeScript, and shared when it takes only some
//                           of shared/ (a list of files, [] for none)
//
// Used by the loader (example-loader.cjs), the thumbnails and the tests. CommonJS, as a loader is.
/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');

const KINDS = ['html', 'react', 'native'];

/** Every file under a folder, by its path in it. */
function walk(dir, sub = '') {
  if (!fs.existsSync(path.join(dir, sub))) return [];
  return fs
    .readdirSync(path.join(dir, sub), { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((e) => {
      const rel = sub ? sub + '/' + e.name : e.name;
      return e.isDirectory() ? walk(dir, rel) : [rel];
    });
}

/**
 * One example (a design in one kind): its example.json, and where each file of the project is on
 * disk, by its path in the project.
 */
function readExample(dir) {
  const kind = path.basename(dir);
  const design = path.dirname(dir);
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'example.json'), 'utf8'));
  const sources = {};
  const config = path.join(design, 'kbach.config.js');
  if (fs.existsSync(config)) sources['kbach.config.js'] = config;
  for (const rel of walk(path.join(design, 'shared'))) {
    if (kind === 'html' && /\.tsx?$|^hooks\//.test(rel)) continue;
    if (meta.shared && !meta.shared.includes(rel)) continue;
    sources[(kind === 'react' ? 'src/' : '') + rel] = path.join(design, 'shared', rel);
  }
  for (const rel of walk(dir)) if (rel !== 'example.json') sources[rel] = path.join(dir, rel);
  return { id: path.basename(design), kind, meta, sources, dirs: [dir, design, path.join(design, 'shared')] };
}

/** Every example, a design's kinds together. */
function listExamples(root) {
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => KINDS.map((kind) => path.join(root, d.name, kind)))
    .filter((dir) => fs.existsSync(path.join(dir, 'example.json')))
    .map(readExample);
}

module.exports = { readExample, listExamples, KINDS };
