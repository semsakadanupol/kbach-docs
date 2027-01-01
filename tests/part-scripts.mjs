// The scripts to copy under the ready-made parts (content/*.md: the JavaScript, TypeScript and React
// tabs): the TypeScript and React ones type-check with the playground's settings, the JavaScript
// (which is what runs in the example) is the TypeScript without its types, its ids are used
// once in the page, and the React one has no class that the page's examples don't have. (No browser.)
//
//   node tests/part-scripts.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import ts from 'typescript';
import { createSystem, createVirtualTypeScriptEnvironment } from '@typescript/vfs';
import * as prettier from 'prettier';
import { COMPILER_OPTIONS } from '../src/playground/ts/options.ts';
import { stripTypes } from '../src/playground/script.ts';

const options = { ...JSON.parse(readFileSync('content/playground/.prettierrc.json', 'utf8')) };
if (!existsSync('public/ts/files.json')) await import('../scripts/ts-files.mjs');
const libs = JSON.parse(readFileSync('public/ts/files.json', 'utf8'));
const env = createVirtualTypeScriptEnvironment(createSystem(new Map(Object.entries(libs))), [], ts, COMPILER_OPTIONS(ts));

let failures = 0;
const check = (ok, msg, details = []) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (ok) return;
  failures++;
  for (const d of details) console.log('       ' + d);
};
const tidy = (code, parser) => prettier.format(code, { ...options, parser });
const words = (html, name) => [...html.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].flatMap((m) => m[1].match(/[^\s(]+\([^)]*\)|\S+/g) ?? []);

for (const page of readdirSync('content').filter((f) => f.endsWith('.md'))) {
  const text = readFileSync('content/' + page, 'utf8').replace(/\r\n/g, '\n');
  if (!text.includes('tab="JavaScript" title="')) continue;
  const fences = [...text.matchAll(/^```(\w+)([^\n]*)\n([\s\S]*?)\n```$/gm)].map(([, lang, meta, code]) => ({ lang, title: /title="([^"]*)"/.exec(meta)?.[1], js: meta.includes('tab="JavaScript"'), code }));
  const html = fences.filter((f) => f.lang === 'preview').map((f) => f.code).join('\n');
  const classes = new Set(words(html, 'class'));
  // (the page's headings have ids too)
  const ids = [...[...text.matchAll(/^#+ .*\{#([\w-]+)\}$/gm)], ...html.matchAll(/ id="([^"]*)"/g)].map((m) => m[1]);
  check(new Set(ids).size === ids.length, `${page}: no id is there twice`, ids);

  for (const [i, { lang, title, js, code }] of fences.entries()) {
    const at = `${page}: ${title}`;
    if (js) {
      const typed = fences[i + 1];
      check(typed?.lang === 'ts' && fences[i + 2]?.lang === 'tsx', `${at} comes with TypeScript and React`);
      check(code === (await tidy(await stripTypes(typed.code, false), 'babel')).trim(), `${at} is the TypeScript without its types`);
    }
    if ((lang !== 'ts' && lang !== 'tsx') || !title) continue;
    const path = `/${page}/${title}`;
    env.createFile(path, code);
    const problems = [...env.languageService.getSyntacticDiagnostics(path), ...env.languageService.getSemanticDiagnostics(path)];
    check(!problems.length, `${at} type-checks`, problems.map((d) => ts.flattenDiagnosticMessageText(d.messageText, ' ')));
    check(code === (await tidy(code, 'typescript')).trim(), `${at} is laid out as Prettier does`);
    // (the phone app's version has its own look)
    if (code.includes("from 'react-native'")) continue;
    const own = words(code, 'className').filter((c) => !classes.has(c));
    check(!own.length, `${at} has the example's classes`, own);
  }
}

if (failures) {
  console.log(`\n${failures} failed`);
  process.exit(1);
}
console.log('\nall passed');
