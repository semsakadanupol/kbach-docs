// The API pages against the installed packages: every name a package exports is on its API page,
// and every subpath export too. A new export fails here until the page names it. (No browser.)
import { readFileSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join } from 'path';
import { check, finish } from './check.js';

const require = createRequire(import.meta.url);
const docs = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, docs), 'utf-8');
const pkgDir = (pkg) => dirname(require.resolve('kbach-' + pkg + '/package.json'));

/** The names an entry file exports: `export { a, b as c }`, `export type { T }`, `export function f`. */
function exportsOf(src) {
  const names = new Set();
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const m of code.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop();
      if (name) names.add(name);
    }
  }
  for (const m of code.matchAll(/export\s+(?:declare\s+)?(?:const|let|function|class|interface|type|enum)\s+(\w+)/g)) names.add(m[1]);
  return [...names];
}

for (const [pkg, page] of [
  ['react', 'react-api'],
  ['react-native', 'react-native-api'],
]) {
  // the published type declarations list exactly what src/index.ts exports
  const names = exportsOf(readFileSync(join(pkgDir(pkg), 'dist', 'index.d.ts'), 'utf-8'));
  const subpaths = Object.keys(JSON.parse(readFileSync(join(pkgDir(pkg), 'package.json'), 'utf-8')).exports)
    .filter((k) => k !== '.' && k !== './package.json')
    .map((k) => 'kbach-' + pkg + k.slice(1));
  check(names.length > 10, 'kbach-' + pkg + ': ' + names.length + ' exports found');
  const md = read('content/' + page + '.md');
  const missing = names.filter((n) => !new RegExp('\\b' + n + '\\b').test(md));
  check(missing.length === 0, '/' + page + ' names every export of kbach-' + pkg + (missing.length ? ' (missing: ' + missing.join(', ') + ')' : ''));
  const missingSub = subpaths.filter((s) => !md.includes(s));
  check(missingSub.length === 0, '/' + page + ' names its subpath exports' + (missingSub.length ? ' (missing: ' + missingSub.join(', ') + ')' : ''));
}
finish();
