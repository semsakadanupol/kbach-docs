// Writes public/ts/files.json: every file the playground's TypeScript service needs, in one
// request:
//   - all of TypeScript's lib files,
//   - the types a page imports: react, react-dom (with csstype) and @kbach/react, each under
//     /node_modules/<name>/ with its package.json, so imports resolve as in a project.
// Taken from the installed packages. Runs before `next build` and `next dev`. Not committed.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(root, 'package.json'));

const files = {};
const tsLib = dirname(require.resolve('typescript/lib/lib.d.ts'));
for (const name of readdirSync(tsLib).filter((n) => /^lib\..*\.d\.ts$/.test(n))) files['/' + name] = readFileSync(join(tsLib, name), 'utf8');

/** A package's declaration files and package.json, at /node_modules/<name>/… */
function addPackage(name, keep = (f) => /\.d\.m?ts$/.test(f)) {
  const dir = dirname(require.resolve(name + '/package.json'));
  const walk = (sub) => {
    for (const entry of readdirSync(join(dir, sub), { withFileTypes: true })) {
      const rel = sub ? sub + '/' + entry.name : entry.name;
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules' && entry.name !== 'ts5.0') walk(rel);
      } else if (rel === 'package.json' || keep(rel)) files['/node_modules/' + name + '/' + rel] = readFileSync(join(dir, rel), 'utf8');
    }
  };
  walk('');
}
addPackage('@types/react');
addPackage('@types/react-dom');
addPackage('csstype');
addPackage('@kbach/react');

const out = join(root, 'public', 'ts');
mkdirSync(out, { recursive: true });
const json = JSON.stringify(files);
writeFileSync(join(out, 'files.json'), json);
console.log(`ts-files: ${Object.keys(files).length} files, ${(json.length / 1024 / 1024).toFixed(1)} MB → public/ts/files.json`);
