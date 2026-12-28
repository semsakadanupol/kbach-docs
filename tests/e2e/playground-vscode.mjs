// The playground's editor works like VS Code: the menu (Ctrl+Shift+P, F1) and the file
// list (Ctrl+P), Alt+Z word wrap, Ctrl+G go to line, the shortcut sheet, and the
// color picker on an arbitrary color's swatch (bg-[#ff6600]). TypeScript's own features are
// playground-typescript.mjs.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { menu, openFile } from './studio.js';

const encode = (t) => Buffer.from(t, 'utf-8').toString('base64url');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const errors = pageErrors(p);
const canvas = () => p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');

const html = '<!doctype html>\n<html lang="en">\n  <head>\n    <title>Page</title>\n  </head>\n  <body>\n    <p id="x" class="bg-[#ff6600] p-4 text-white">Orange</p>\n  </body>\n</html>\n';
await p.goto('http://localhost:5176/playground?vscode#code=' + encode(html), { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
await p.click('.cm-editor:visible .cm-content');

// --- Ctrl+Shift+P: the commands, filtered by what's typed; Enter runs one
await p.keyboard.press('Control+Shift+P');
await p.waitForSelector('[role="dialog"][aria-label="Menu"]');
check(await p.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Search the menu'), 'Ctrl+Shift+P opens the menu, ready to type in');
await p.keyboard.type('wrap');
const wrapItem = await p.$eval('[role="listbox"] [role="option"][aria-selected="true"]', (o) => o.textContent);
check(/long lines/.test(wrapItem), 'typing filters the commands: ' + wrapItem);
const wrapped = () => p.$eval('.cm-editor:visible .cm-content', (c) => c.classList.contains('cm-lineWrapping'));
const before = await wrapped();
await p.keyboard.press('Enter');
await p.waitForTimeout(400);
const after = await wrapped();
check(!(await p.$('[role="dialog"][aria-label="Menu"]')) && before !== after, 'Enter runs it (word wrap ' + before + ' → ' + after + ') and closes the menu');

// --- Alt+Z: word wrap back, as VS Code
await p.click('.cm-editor:visible .cm-content');
await p.keyboard.press('Alt+z');
await p.waitForTimeout(300);
check((await wrapped()) === before, 'Alt+Z toggles word wrap');

// --- Ctrl+P: the files
await p.keyboard.press('Control+p');
await p.waitForSelector('[role="dialog"][aria-label="Go to a file"]');
const files = await p.$$eval('[role="listbox"] [role="option"]', (os) => os.map((o) => o.textContent));
check(files.some((f) => f.includes('index.html')) && files.some((f) => f.includes('script.js')) && files.some((f) => f.includes('kbach.config.js')) && files.some((f) => f.includes('kbach.css')), 'Ctrl+P lists the files: ' + files.map((f) => f.split(/\s/)[0]).join(', '));
await p.keyboard.type('native');
await p.keyboard.press('Enter');
await p.waitForTimeout(500);
const tab = await p.$eval('[role="tablist"][aria-label="Files"] [role="tab"][aria-selected="true"]', (t) => t.textContent);
check(/native-styles\.js/.test(tab), 'Enter on native-styles.js opens its tab (' + tab + ')');

// --- F1 opens the commands too, Esc closes
await p.keyboard.press('F1');
const f1 = !!(await p.waitForSelector('[role="dialog"][aria-label="Menu"]', { timeout: 2000 }).catch(() => null));
await p.keyboard.press('Escape');
await p.waitForTimeout(200);
check(f1 && !(await p.$('[role="dialog"][aria-label="Menu"]')), 'F1 opens the menu, Esc closes it');

// --- Ctrl+G: the Go to line box
await openFile(p, 'index.html');
await p.click('.cm-editor:visible .cm-content');
await p.keyboard.press('Control+g');
await p.waitForTimeout(300);
check(!!(await p.$('.cm-editor:visible .cm-panel input[name="line"], .cm-editor:visible .cm-gotoLine input')), 'Ctrl+G opens Go to line');
await p.keyboard.press('Escape');

// --- the shortcut sheet lists them
await menu(p, 'keys');
const sheet = await p.$eval('[role="dialog"][aria-label="Keyboard shortcuts"]', (d) => d.textContent);
check(/Ctrl\+Shift\+P/.test(sheet) && /Ctrl\+P/.test(sheet) && /F12/.test(sheet) && /F2/.test(sheet) && /Alt\+click/.test(sheet), 'the shortcut sheet lists the palette, F12, F2 and Alt+click');
await p.keyboard.press('Escape');

// --- the color picker: bg-[#ff6600]'s swatch opens it; a picked color goes into the code and the page
const swatch = await p.$('.cm-editor:visible .cm-kb-swatch-pick');
check(!!swatch && (await swatch.getAttribute('aria-label')) === 'Pick a color for #ff6600', 'an arbitrary color’s swatch is a color picker');
await swatch.click();
await p.waitForTimeout(200);
await p.evaluate(() => {
  const picker = document.querySelector('input[type="color"][aria-label="Pick a color"]');
  picker.value = '#22c55e';
  picker.dispatchEvent(new Event('input', { bubbles: true }));
  picker.dispatchEvent(new Event('change', { bubbles: true }));
});
await p.waitForTimeout(1200);
const code = await p.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
const bg = await canvas().evaluate(() => getComputedStyle(document.getElementById('x')).backgroundColor);
check(code.includes('bg-[#22c55e]') && !code.includes('#ff6600') && bg === 'rgb(34, 197, 94)', 'picking #22c55e writes bg-[#22c55e] into the code, and the page shows it (' + bg + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
