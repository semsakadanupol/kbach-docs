// Variant groups in the playground (src/playground/groups.ts, and canvas-groups.js inside the
// canvas): both expanders give exactly what the engine's own expand_groups gives, for the cases
// the engine, the Expo Go port and @kbach/react/tools share (core-engine/tests/variant-groups.json,
// copied here: this repo is separate) and a few more; and a fix lands inside its group. (No browser.)
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { editClassList, fixInGroups, flatClasses, flatHtml, writtenFix } from '../src/playground/groups.ts';

const require = createRequire(import.meta.url);
const { expand_groups } = require('@kbach/core-engine/node');
const runtimeFlat = new Function(readFileSync(new URL('../src/playground/canvas-groups.js', import.meta.url), 'utf-8') + '\nreturn __kbFlatClasses;')();

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};

const CASES = [
  'hover:(bg-blue-7 shadow-lg)',
  'p-4 hover:(bg-blue-7 shadow-lg) text-white',
  'md:hover:(bg-sky-7 text-white)',
  'dark:(bg-gray-10 hover:bg-gray-9)',
  'md:(p-8 hover:(bg-sky-7 text-white))',
  'group-hover:(opacity-100 translate-x-0) @md:(grid-cols-2)',
  'active:(bg-blue-6 opacity-50)',
  'hover:(\n  bg-blue-7\n  shadow-lg\n)',
  'hover:( bg-blue-7 )',
  'hover:()',
  'hover:(-translate-y-0.5 p-4! !m-2)',
  'hover:(p-4 m-2)!',
  'hover:(p-4! !m-2)!',
  'p-(--x)',
  'hover:p-(--x)',
  'bg-[url(a.png)]',
  'w-[calc(100%-1rem)]',
  '[&:hover]:underline',
  'supports-[display:grid]:grid',
  'has-[:checked]:(ring-2)x',
  'hover:(bg-[url(a.png)] w-[calc(100%-1rem)] p-(--x))',
  'has-[:checked]:(ring-2 ring-sky-6)',
  'hover:(bg-blue-7 shadow-lg',
  'p-4 hover:(bg-blue-7',
  '  p-4   hover:bg-blue-7 ',
  ':(a b)',
  'sad :( face',
  '',
  // the playground's own: a motion-safe group (the order fix on Troubleshooting) and a compose-style string
  'motion-safe:(hover:scale-110 active:scale-90)',
  'rounded-lg bg-blue-6 px-4 py-2 hover:(bg-blue-7 shadow-lg) dark:(bg-blue-5 hover:bg-blue-4)',
];
const norm = (s) => s.trim().split(/\s+/).filter(Boolean).join(' ');
let tsOk = 0;
let rtOk = 0;
for (const c of CASES) {
  const want = norm(expand_groups(c));
  if (norm(flatClasses(c)) === want) tsOk++;
  else check(false, 'groups.ts ' + JSON.stringify(c) + ' → ' + JSON.stringify(flatClasses(c)) + ', the engine: ' + JSON.stringify(want));
  if (norm(runtimeFlat(c)) === want) rtOk++;
  else check(false, 'canvas-groups.js ' + JSON.stringify(c) + ' → ' + JSON.stringify(runtimeFlat(c)) + ', the engine: ' + JSON.stringify(want));
}
check(tsOk === CASES.length, 'flatClasses (groups.ts) gives what the engine gives, ' + tsOk + '/' + CASES.length + ' cases');
check(rtOk === CASES.length, 'the canvas expander (canvas-groups.js) gives what the engine gives, ' + rtOk + '/' + CASES.length + ' cases');

// --- the canvas's HTML: a grouped class attribute is written flat, others untouched
check(
  flatHtml('<p class="p-4 hover:(bg-blue-7 underline)">a</p><i class=\'x\'>b</i>') === '<p class="p-4 hover:bg-blue-7 hover:underline">a</p><i class=\'x\'>b</i>',
  'flatHtml writes a grouped class attribute as its flat classes',
);
// a quote in an arbitrary value doesn't end the class list
check(
  flatHtml('<p class="before:content-[\'hi\'] hover:(p-4 underline)">a</p>') === '<p class="before:content-[\'hi\'] hover:p-4 hover:underline">a</p>',
  "flatHtml: a list with content-['hi'] in it is read whole",
);
{
  const joined = 'const a = \'<p class="\' + on(\'hover:(p-4 m-2)\') + \'">\';';
  check(flatHtml(joined) === joined, 'flatHtml: a class attribute joined from strings is left alone');
}

// --- a fix lands inside its group
check(writtenFix('hover:bg-blue-500', 'bg-blue-500', 'hover:bg-blue-6') === 'bg-blue-6', 'writtenFix: inside hover:(…), bg-blue-500 becomes bg-blue-6');
check(writtenFix('bg-blue-500', 'bg-blue-500', 'bg-blue-6') === 'bg-blue-6', 'writtenFix: a plain class becomes its fix');
check(writtenFix('hover:bg-blue-500', 'bg-blue-500', 'focus:bg-blue-6') === null, "writtenFix: a fix that drops the group's variant isn't written there");
const fixes = new Map([['hover:bg-blue-500', 'hover:bg-blue-6'], ['md:hover:text-gray-900', 'md:hover:text-gray-11']]);
check(
  fixInGroups('<a class="p-4 hover:(bg-blue-500 underline) md:(hover:(text-gray-900))">', fixes) === '<a class="p-4 hover:(bg-blue-6 underline) md:(hover:(text-gray-11))">',
  'fixInGroups fixes each grouped class where it is written, nested groups too',
);
check(fixInGroups("cls = 'p-4 bg-blue-500'", fixes) === "cls = 'p-4 bg-blue-500'", 'fixInGroups leaves strings without a group alone (replaceClass does those)');

// --- Inspect's changes to a class list keep its groups
for (const [written, remove, add, want] of [
  ['p-4 hover:(bg-ink text-bone)', [], ['m-2'], 'p-4 hover:(bg-ink text-bone) m-2'],
  ['p-4 hover:(bg-ink text-bone) m-2', ['hover:bg-ink'], [], 'p-4 hover:(text-bone) m-2'],
  ['p-4 hover:(bg-ink text-bone) m-2', ['hover:bg-ink', 'hover:text-bone'], [], 'p-4 m-2'],
  ['p-4 md:(m-2 hover:(underline))', ['md:hover:underline'], [], 'p-4 md:(m-2)'],
  ['md:(hover:(underline))', ['md:hover:underline'], [], ''],
  ['p-4 hover:(bg-ink text-bone)', ['p-4'], [], 'hover:(bg-ink text-bone)'],
  ['p-4 hover:(bg-ink text-bone)', ['hover:bg-ink'], ['hover:bg-clay'], 'p-4 hover:(bg-clay text-bone)'],
  ['p-4 hover:(bg-ink text-bone)', ['hover:bg-ink'], ['bg-clay'], 'p-4 hover:(text-bone) bg-clay'],
  ['bg-[url(a:(b))] hover:(p-4 m-2)', ['hover:p-4'], [], 'bg-[url(a:(b))] hover:(m-2)'],
])
  check(editClassList(written, remove, add) === want, 'editClassList: ' + JSON.stringify(written) + ' - ' + remove + ' + ' + add + ' = ' + JSON.stringify(editClassList(written, remove, add)));

console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
