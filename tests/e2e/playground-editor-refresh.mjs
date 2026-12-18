// The playground editor's class checks and color swatches keep up with what they depend on, not
// only with typing (2026-12-18, the user: "i saw some bug in kbach editor"): a color added, changed
// or removed in kbach.config.js while index.html is left alone, and an engine that loads after the
// editor. And a class list with the other kind of quote in it (content-['x']) is read whole.
import { chromium } from 'playwright';
let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const URL = 'http://localhost:5176/playground';
const b = await chromium.launch();
const errors = [];
const open = async (route) => {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  p.on('pageerror', (e) => !/about:srcdoc/.test(e.stack || '') && errors.push(e.message));
  if (route) await route(p);
  await p.goto(URL, { waitUntil: 'load' });
  await p.waitForSelector('.cm-editor:visible .cm-content');
  return p;
};
const ED = '.cm-editor:visible .cm-content';
const tab = (p, name) => p.click('button[role="tab"]:has-text("' + name + '")');
const warned = (p) => p.$$eval('.cm-editor', (eds) => [...eds.find((e) => e.offsetParent).querySelectorAll('.cm-lintRange-warning')].map((e) => e.textContent));
const swatches = (p) => p.$$eval('.cm-editor', (eds) => [...eds.find((e) => e.offsetParent).querySelectorAll('.cm-kb-swatch')].map((e) => e.style.background));
/** Waits until `read` gives what `want` accepts (or 5s), then returns the last value read. */
const until = async (p, read, want, ms = 5000) => {
  const end = Date.now() + ms;
  let v = await read(p);
  while (!want(v) && Date.now() < end) {
    await p.waitForTimeout(50);
    v = await read(p);
  }
  return v;
};
const config = (colors) => 'window.kbachConfig = {\n  extend: { colors: ' + JSON.stringify(colors) + ' },\n};\n';

// --- kbach.config.js changes which classes exist, and their colors ---
{
  const p = await open();
  await p.fill(ED, '<p class="bg-zebra p-4">x</p>');
  let w = await until(p, warned, (v) => v.length > 0);
  check(w.join() === 'bg-zebra', 'bg-zebra is flagged: no such color yet (' + w.join() + ')');
  const setConfig = async (colors) => {
    await tab(p, 'kbach.config.js');
    await p.fill(ED, config(colors));
    await tab(p, 'index.html');
  };
  await setConfig({ zebra: '#ff0000' });
  w = await until(p, warned, (v) => !v.length);
  let s = await until(p, swatches, (v) => v.length > 0);
  check(!w.length, 'added in kbach.config.js: the warning goes, with index.html untouched (' + w.join() + ')');
  check(s.join() === 'rgb(255, 0, 0)', 'and its swatch shows (' + s.join() + ')');
  await setConfig({ zebra: '#00ff00' });
  s = await until(p, swatches, (v) => v.join() === 'rgb(0, 255, 0)');
  check(s.join() === 'rgb(0, 255, 0)', 'the color changed there: the swatch follows (' + s.join() + ')');
  await setConfig({});
  w = await until(p, warned, (v) => v.length > 0);
  s = await until(p, swatches, (v) => !v.length);
  check(w.join() === 'bg-zebra' && !s.length, 'removed: flagged again, no swatch (' + w.join() + ' / ' + s.join() + ')');

  // --- a quote inside a class list ---
  await p.fill(ED, '<p class="before:content-[\'hi\'] bg-blue-500 text-sky-6">x</p>');
  w = await until(p, warned, (v) => v.length > 0);
  s = await until(p, swatches, (v) => v.length > 0);
  check(w.join() === 'bg-blue-500' && s.length === 1, 'class="…content-[\'hi\'] bg-blue-500 text-sky-6": checked and colored past the quote (' + w.join() + ' / ' + s.join() + ')');
  await p.click('button:has-text("Format")');
  const text = (q) => q.evaluate(() => [...document.querySelectorAll('.cm-editor')].find((e) => e.offsetParent).querySelector('.cm-content').textContent);
  const sorted = await until(p, text, (t) => t.includes('text-sky-6 before:content'));
  check(sorted.includes("bg-blue-500 text-sky-6 before:content-['hi']"), 'Format sorts it, the quoted value whole');

  // --- not classes: a joined string, a template's ${…} ---
  await tab(p, 'script');
  await p.fill(ED, 'const on = "x";\nconst a = \'<p class="\' + on + \'">\';\nconst el = document.body;\nel.className = `p-4 ${ on } bg-blue-500`;\nel.className = "after:content-[\'a\'] bg-red-500";\n');
  w = await until(p, warned, (v) => v.length > 1);
  check(w.join() === 'bg-blue-500,bg-red-500', 'script: class="\' + on + \'" and ${ on } are code, the classes beside them checked (' + w.join() + ')');
  await p.context().close();
}

// --- the engine loads after the editor (a slow connection) ---
{
  let release;
  const held = new Promise((r) => (release = r));
  const p = await open((page) => page.route('**/*.wasm', async (r) => (await held, r.continue())));
  await p.fill(ED, '<p class="bg-blue-500 text-sky-6">x</p>');
  await p.waitForTimeout(800); // the check (250ms after typing) has come and gone with no engine
  check((await warned(p)).length === 0 && (await swatches(p)).length === 0, 'no engine yet: nothing checked or colored');
  release();
  const w = await until(p, warned, (v) => v.length > 0);
  const s = await until(p, swatches, (v) => v.length > 0);
  check(w.join() === 'bg-blue-500' && s.length === 1, 'the engine arrives: checked and colored without a keystroke (' + w.join() + ' / ' + s.join() + ')');
  await p.context().close();
}

check(!errors.length, 'no page errors ' + errors.join(' | '));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
