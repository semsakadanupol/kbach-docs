// Runs the browser tests against the built site.
//
//   npm run test:e2e              build, then every suite
//   npm run test:e2e -- layout    build, then the suites with "layout" in their name
//
// Each suite is a Node script that drives a real browser and prints one "OK" or "FAIL" line
// per check. They run 4 at a time, the longest first. A suite that fails runs once more on
// its own, since a busy computer can make a wait too short.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../../scripts/serve.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const docs = join(here, '..', '..');
const PORT = 5176;
const AT_ONCE = 4;
const LONGEST = ['playground-examples-work', 'home', 'scroll-reveal', 'playground-switch', 'docs-site', 'playground-skeleton', 'playground-examples-menu'].map((n) => n + '.mjs');
const filter = process.argv[2] ?? '';

const rank = (f) => (LONGEST.includes(f) ? LONGEST.indexOf(f) : LONGEST.length);
const suites = readdirSync(here)
  .filter((f) => f.endsWith('.mjs') && f !== 'run.mjs' && f.includes(filter))
  .sort((a, b) => rank(a) - rank(b));
if (suites.length === 0) {
  console.error('No suite matches "' + filter + '"');
  process.exit(1);
}
if (!existsSync(join(docs, 'out', 'index.html'))) {
  console.error('No build in out/: run npm run build first (or npm run test:e2e, which builds).');
  process.exit(1);
}
const server = await serve(join(docs, 'out'), PORT).catch((e) => {
  console.error('Could not serve out/ on port ' + PORT + ' (is it free?): ' + e.message);
  process.exit(1);
});
mkdirSync(join(here, 'shots'), { recursive: true });

/** Runs one suite and prints its result, with what failed; `last`: it won't run again. */
async function run(suite, last) {
  const started = Date.now();
  const { code, text } = await new Promise((resolve) => {
    let text = '';
    const child = spawn(process.execPath, [suite], { cwd: here, stdio: ['ignore', 'pipe', 'pipe'] });
    child.stdout.on('data', (d) => (text += d));
    child.stderr.on('data', (d) => (text += d));
    child.on('exit', (code) => resolve({ code, text }));
  });
  const ok = (text.match(/^OK /gm) ?? []).length;
  const passed = code === 0 && ok > 0 && !/^FAIL /m.test(text);
  console.log((passed ? 'PASS ' : last ? 'FAIL ' : 'AGAIN ') + suite.padEnd(36) + String(ok).padStart(3) + ' checks  ' + ((Date.now() - started) / 1000).toFixed(1) + 's');
  if (!passed) {
    // each FAIL line with the indented lines under it, or the end of the output after a crash
    const failed = text.match(/^FAIL .*(\n\s+\S.*)*/gm);
    console.log(failed ? failed.join('\n') : text.split('\n').slice(-15).join('\n'));
  }
  return passed;
}

const queue = [...suites];
const again = [];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let suite; (suite = queue.shift()); ) if (!(await run(suite, false))) again.push(suite);
  }),
);
let failures = 0;
for (const suite of again) if (!(await run(suite, true))) failures++;

server.close();
console.log(failures ? failures + ' of ' + suites.length + ' suites FAILED' : 'All ' + suites.length + ' suites passed');
process.exit(failures ? 1 : 0);
