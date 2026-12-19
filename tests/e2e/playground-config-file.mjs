// kbach.config.js keeps its frame, as index.html keeps its skeleton (2026-12-19, the user: "make
// kbach config js like html tag in playground delete, replace, etc"): what select all, Delete,
// typing and pasting leave, in the editor and on the page. The rules: tests/config-file.mjs.
import { chromium } from 'playwright';
const BASE = process.env.BASE ?? 'http://localhost:5176';
let failures = 0;
const check = (ok, msg) => { console.log((ok ? 'OK   ' : 'FAIL ') + msg); if (!ok) failures++; };
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on('pageerror', (e) => !/about:srcdoc/.test(e.stack || '') && errors.push(e.message));
await p.goto(BASE + '/playground', { waitUntil: 'networkidle' });

const content = '.cm-editor:visible .cm-content';
const text = () => p.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
/** the file once `ok` is true of it (or as it is after 5s) */
const when = async (ok) => {
  let t = '';
  for (let i = 0; i < 100; i++) if (ok((t = await text()))) break; else await p.waitForTimeout(50);
  return t;
};
const open = (name) => p.click(`[role="tablist"][aria-label="Files"] [role="tab"]:has-text("${name}")`);
const problems = () => p.$$eval('.cm-editor:visible .cm-kb-errmsg', (ms) => ms.map((m) => m.textContent));
const noProblems = async () => { for (let i = 0; i < 100 && (await problems()).length; i++) await p.waitForTimeout(50); return (await problems()).length === 0; };
const paste = (t) =>
  p.$eval(content, (el, t) => {
    const data = new DataTransfer();
    data.setData('text/plain', t);
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  }, t);
const all = async (key) => { await p.click(content); await p.keyboard.press('Control+a'); if (key) await p.keyboard.press(key); };

for (const kind of ['HTML', 'React']) {
  if (kind === 'React') {
    // (by its link: switching the edited page would ask first)
    await p.goto('about:blank');
    await p.goto(BASE + '/playground#example=1-landing&mode=react', { waitUntil: 'networkidle' });
    await p.locator('[role="tab"]:has-text("App.jsx")').waitFor();
  }
  const opens = kind === 'HTML' ? 'window.kbachConfig = {' : 'module.exports = {';
  await open('kbach.config.js');
  const start = await when((t) => t.includes(opens));
  const dim = await p.$$eval('.cm-editor:visible .cm-kb-locked', (els) => els.map((e) => e.textContent));
  check(dim.join(' ') === opens + ' };', kind + ': the opening line and }; are dimmed, nothing else (' + dim.join(' ') + ')');

  await all('Backspace');
  const empty = await when((t) => !t.includes('extend'));
  check(empty.includes(opens) && /darkMode: 'class'/.test(empty) && /\n\};\n?$/.test(empty), kind + ': select all + Backspace leaves a working, empty config');
  check(await noProblems(), kind + ': with no error marked');

  // the cursor is inside: a setting typed there, its brace closed by the editor
  await p.keyboard.insertText("extend: { colors: { brand: '#ff0000' } },");
  const typed = await when((t) => t.includes('#ff0000'));
  check(/darkMode: 'class',\n {2}extend: \{ colors: \{ brand: '#ff0000' \} \},\n\};/.test(typed) && (await noProblems()), kind + ': the cursor is inside it, ready for the first setting');
  await p.keyboard.press('Control+z');
  if ((await text()).includes(opens) && !(await text()).includes('brand')) await p.keyboard.press('Control+z');
  check((await when((t) => t === start)) === start, kind + ': Undo brings the file back');

  // typed over, letter by letter: they stay in order, inside the frame
  await all();
  await p.keyboard.type('prefix', { delay: 20 });
  const letters = await when((t) => t.includes('prefix'));
  check(letters.includes(opens) && /\n {2}prefix\n\};/.test(letters), kind + ': select all + typing goes inside the frame');
  await p.keyboard.press('Escape');

  // a piece pasted over everything; then a whole config, in the other kind's form
  await all();
  await paste("extend: {\n  colors: { brand: '#00ff00' },\n},");
  const piece = await when((t) => t.includes('#00ff00'));
  check(piece.includes(opens) && !piece.includes('prefix') && (await noProblems()), kind + ': select all + a pasted piece makes a working config');
  const other = kind === 'HTML' ? 'module.exports' : 'window.kbachConfig';
  await p.keyboard.press('Control+Home');
  await paste('// mine\n' + other + " = {\n  darkMode: 'class',\n  extend: { colors: { brand: '#0000ff' } },\n};\n");
  const whole = await when((t) => t.includes('#0000ff'));
  check(whole.startsWith('// mine\n' + opens) && !whole.includes(other) && !whole.includes('#00ff00') && (await noProblems()), kind + ': a whole config pasted replaces the file, as ' + opens.slice(0, -4));
  if (kind === 'HTML') {
    await open('index.html');
    await p.click(content);
    await p.keyboard.press('Control+a');
    await p.keyboard.insertText('<p id="mine" class="text-brand">mine</p>');
    const color = async () => { for (const f of p.frames()) { const c = await f.evaluate(() => { const e = document.getElementById('mine'); return e && getComputedStyle(e).color; }).catch(() => null); if (c) return c; } };
    for (let i = 0; i < 100 && (await color()) !== 'rgb(0, 0, 255)'; i++) await p.waitForTimeout(100);
    check((await color()) === 'rgb(0, 0, 255)', 'the page uses the pasted config: text-brand is ' + (await color()));
    await open('kbach.config.js');
    await p.click(content);
    await paste('module.exports = {};');
    await when((t) => !t.includes('#0000ff'));
  } else {
    await p.keyboard.press('Control+Home');
    await paste('module.exports = {};');
    await when((t) => !t.includes('#0000ff'));
  }
  await p.locator('[role="status"] button:has-text("Undo")').click();
  check((await when((t) => t.includes('#0000ff'))) === whole, kind + ': and Undo in the status bar brings the old one back');

  // the frame's own text: Backspace at its ends does nothing
  await p.click('.cm-editor:visible .cm-line:has-text("' + opens + '")');
  await p.keyboard.press('End');
  for (let i = 0; i < 3; i++) await p.keyboard.press('Backspace');
  await p.keyboard.press('Control+End');
  for (let i = 0; i < 4; i++) await p.keyboard.press('Backspace');
  await p.waitForTimeout(200);
  const kept = await text();
  check(kept.includes(opens) && /\}\s*;?\s*$/.test(kept) && (await noProblems()), kind + ': Backspace after the opening line and at the end of the file doesn’t eat the frame ' + JSON.stringify(kept.slice(-12)));
  // Format still works on it
  await p.click('button:has-text("Format"):visible');
  check(/\};\n?$/.test(await when((t) => /\};\n?$/.test(t))) && (await noProblems()), kind + ': Format still formats the file');
}
check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
