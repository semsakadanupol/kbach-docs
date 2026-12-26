// The React and React Native examples' TypeScript (content/playground/<id>/<kind>/ and the files
// its kinds share, <id>/shared/: every .tsx and .ts): each one type-checks with the playground's
// own TypeScript settings, with the project's other files beside it as the playground has them, and
// taking its types out (what the JS / TS switch does) gives its JavaScript twin (.jsx, .js) exactly,
// so the two never drift apart. Node runs the TypeScript files as they are. (No browser.)
//
//   node tests/example-types.mjs           check
//   node tests/example-types.mjs --write   write every .jsx / .js twin from its .tsx / .ts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';
import { createSystem, createVirtualTypeScriptEnvironment } from '@typescript/vfs';
import * as prettier from 'prettier';
import { COMPILER_OPTIONS, PATHS } from '../src/playground/ts/options.ts';
import { ASSET_TYPES, ASSET_TYPES_PATH } from '../src/playground/ts/assetTypes.ts';
import { stripTypes } from '../src/playground/script.ts';
import { listExamples } from '../scripts/example-folder.cjs';

const write = process.argv.includes('--write');
const DIR = 'content/playground';
const lf = (s) => s.replace(/\r\n/g, '\n');
const read = (p) => lf(readFileSync(p, 'utf8'));
const options = { ...JSON.parse(readFileSync(`${DIR}/.prettierrc.json`, 'utf8')), parser: 'babel' };

let failures = 0;
const check = (ok, msg, details = []) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) {
    failures++;
    for (const d of details) console.log('       ' + d);
  }
};

// the TypeScript service the playground runs (ts.worker.ts), with its files (public/ts/files.json)
if (!existsSync('public/ts/files.json')) await import('../scripts/ts-files.mjs');
const libs = JSON.parse(readFileSync('public/ts/files.json', 'utf8'));
const env = createVirtualTypeScriptEnvironment(createSystem(new Map(Object.entries(libs))), [], ts, COMPILER_OPTIONS(ts));
env.createFile(ASSET_TYPES_PATH, ASSET_TYPES);
const put = (path, text) => (env.getSourceFile(path) ? env.updateFile(path, text || ' ') : env.createFile(path, text || ' '));

const twinOf = (path) => path.replace(/\.ts(x?)$/, '.js$1');
let previous = [];
for (const { id: design, kind, sources } of listExamples(DIR)) {
  if (kind === 'html') continue;
  const id = `${design} (${kind})`;
  // the project's TypeScript files, by their path in it (/src/App.tsx, /components/Card.tsx)
  const tsFiles = Object.keys(sources).filter((rel) => /\.tsx?$/.test(rel));
  check(tsFiles.includes(kind === 'react' ? 'src/App.tsx' : 'App.tsx'), `${id}: has its App in TypeScript`);
  // (the last example's files emptied: a file of the same name here must not see them)
  for (const path of previous) put(path, '');
  previous = tsFiles.map((rel) => '/' + rel);
  put(PATHS.config, sources['kbach.config.js'] ? read(sources['kbach.config.js']) : 'export default {};');
  for (const rel of tsFiles) put('/' + rel, read(sources[rel]));

  for (const rel of tsFiles) {
    // 1. no problems, as the playground's editor would show them
    const path = '/' + rel;
    const problems = [...env.languageService.getSyntacticDiagnostics(path), ...env.languageService.getSemanticDiagnostics(path)].map((d) => {
      const { line } = ts.getLineAndCharacterOfPosition(d.file, d.start ?? 0);
      return `${rel}:${line + 1}  ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`;
    });
    check(problems.length === 0, `${id}: ${rel} type-checks`, problems);

    // 2. without its types, it's the JavaScript twin
    const jsName = twinOf(rel);
    const twin = twinOf(sources[rel]);
    const stripped = await stripTypes(read(sources[rel]), rel.endsWith('x'));
    if (stripped === null) {
      check(false, `${id}: ${rel} parses`);
      continue;
    }
    const js = await prettier.format(stripped, options);
    if (write) writeFileSync(twin, js);
    const now = existsSync(twin) ? read(twin) : '';
    const firstDiff = (() => {
      const a = now.split('\n');
      const b = js.split('\n');
      const i = a.findIndex((l, k) => l !== b[k]);
      const k = i === -1 ? Math.min(a.length, b.length) : i;
      return [`line ${k + 1}`, `  ${jsName}:     ${a[k] ?? '(end)'}`, `  from ${rel}: ${b[k] ?? '(end)'}`, 'node tests/example-types.mjs --write makes it from the TypeScript'];
    })();
    check(now === js, `${id}: ${rel} without its types is ${jsName}`, now === js ? [] : firstDiff);
  }
}

if (failures) {
  console.log(`\n${failures} failed`);
  process.exit(1);
}
console.log('\nall passed');
