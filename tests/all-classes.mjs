// "Every class" and "Every variant" really list them all: each class and each variant the engine
// suggests in an editor matches a name in the pages' tables. No browser needed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BASE_UTILITIES, COLOR_PREFIXES, MODIFIERS } from 'kbach-react/tools';

const read = (page) => readFileSync(join(import.meta.dirname, '../content', page + '.md'), 'utf8').replace(/\r\n/g, '\n');
/** The names in the first column of a page's tables; `*` stands for anything. */
const names = (page) =>
  [...read(page).matchAll(/^\|([^|]*)\|/gm)]
    .flatMap(([, cell]) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]))
    .map((name) => new RegExp('^' + name.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*+/g, (stars) => (stars.length > 1 || name === '*:' ? stars.replace(/\*/g, '\\*') : '.+')) + '$'));

let failed = false;
for (const [what, page, all] of [
  ['class', 'all-classes', [...BASE_UTILITIES, ...COLOR_PREFIXES.map((p) => p + '-sky-6')]],
  ['variant', 'all-variants', MODIFIERS],
]) {
  const listed = names(page);
  const missing = all.filter((name) => !listed.some((r) => r.test(name)));
  if (missing.length) {
    failed = true;
    console.log(`FAIL ${page}.md has no row for ${missing.length} of ${all.length}: ${missing.slice(0, 60).join(' ')}`);
  } else console.log(`${page}: all ${all.length} ${what} names have a row`);
}
if (failed) process.exit(1);
console.log('all passed');
