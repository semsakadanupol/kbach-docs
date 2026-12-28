// The playground's three bars (header / code / result), the fresh start on reload, Bring back, Start again.
import { chromium } from 'playwright';
import { cursorAfter, hasLine } from './example-link.js';
import { check, finish, pageErrors } from './check.js';
import { menu, menuEntries, openFile } from './studio.js';

const URL = 'http://localhost:5176/playground';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
const errors = pageErrors(p);
await p.goto(URL, { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content');
await p.waitForTimeout(1200);

// the header names the one example (there is no examples menu)
const exampleName = () => p.evaluate(() => document.querySelector('header').querySelector('.truncate.font-semibold')?.textContent.trim() ?? '');
const firstLine = () => p.$eval('.cm-editor:visible .cm-line', (e) => e.textContent);
const statusText = () => p.$eval('section[aria-label="Code"] > div:last-of-type', (e) => e.textContent);
const noticeText = () => p.$$eval('[role="status"]', (els) => els.map((e) => e.textContent).join(' | '));
const menuTexts = async () => (await menuEntries(p)).map((i) => i.text);

// --- where each control lives
const where = await p.evaluate(() => {
  const inSec = (label, sel) => !!document.querySelector('section[aria-label="' + label + '"] ' + sel);
  const header = document.querySelector('header');
  const inHeader = (sel) => !!header.querySelector(sel);
  const words = (el) => [...el.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => (x.getAttribute('aria-label') ?? x.textContent).trim());
  return {
    header: words(header),
    code: words(document.querySelector('section[aria-label="Code"]').firstElementChild),
    result: words(document.querySelector('section[aria-label="Result"]').firstElementChild),
    // every main button has a word on it; only the site's own theme and GitHub are icons
    wordless: [...document.querySelectorAll('section[aria-label="Code"], section[aria-label="Result"]')].flatMap((s) => [...s.firstElementChild.querySelectorAll('button')]).filter((x) => x.offsetParent && !x.textContent.trim() && !/^Close /.test(x.getAttribute('aria-label'))).map((x) => x.getAttribute('aria-label')),
    headerName: inHeader('.truncate.font-semibold'),
    toolbars: inSec('Result', '[role="switch"]') || !!document.querySelector('[role="menu"]'),
    outputFooter: document.querySelector('section[aria-label="Result"]').lastElementChild.querySelector('iframe, .font-mono.leading-5, [role="log"], textarea, input') === null && !document.querySelector('section[aria-label="Result"]').lastElementChild.className.includes('bg-code'),
  };
});
check(where.headerName && ['HTML', 'React', 'React Native', 'Menu', 'Share'].every((w) => where.header.includes(w)), 'the header: the design, its kind, Menu and Share ' + JSON.stringify(where.header));
check(where.code.includes('All files') && where.wordless.length === 0 && !where.toolbars, 'over the code: its files and All files, each with a word ' + JSON.stringify(where.code) + ' ' + JSON.stringify(where.wordless));
check(where.result.slice(0, 5).join() === 'Desktop,Tablet,Phone,Console,Inspect' && where.result.slice(5).join() === 'macOS,Windows', 'over the result: its size, Console and Inspect; under it, on Desktop, only whose browser it is ' + JSON.stringify(where.result));
check(!where.outputFooter, 'the preview has no footer under it');

// --- a fresh start every visit
check((await exampleName()) === 'Atelier Nord' && (await firstLine()) === '<!doctype html>' && (await p.$('[aria-label="(edited)"]')) === null, 'a first visit opens the first example, under its name, untouched: Atelier Nord (' + (await exampleName()) + ')');
await p.click('.cm-editor:visible .cm-content');
// the end of the <body …> line (its attributes vary)
await cursorAfter(p, '<body');
// (the line wraps: End goes to the end of a row, so it's pressed again)
for (let i = 0; i < 6; i++) await p.keyboard.press('End');
await p.keyboard.type('\n<!-- mine -->', { delay: 10 });
await p.waitForTimeout(900);
check((await p.$('[aria-label="(edited)"]')) !== null, 'editing marks the code as edited');
let items = await menuTexts();
check(items.some((t) => t.startsWith('Start Atelier Nord again')) && !items.some((t) => t.startsWith('Bring back')), 'the menu offers to start Atelier Nord again (and nothing to bring back yet): ' + items.join(' / '));

await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content');
await p.waitForTimeout(1200);
check(!(await hasLine(p, '<!-- mine -->')) && (await exampleName()) === 'Atelier Nord' && (await p.$('[aria-label="(edited)"]')) === null, 'a reload starts again from the untouched Atelier Nord (first line: ' + (await firstLine()) + ')');
const st = await noticeText();
check(st.includes('This is a fresh start') && st.includes('Bring back my last code'), 'a message says so, and offers the last code back: ' + st.trim());
items = await menuTexts();
check(items.includes('Bring back my last code') && !items.some((t) => t.startsWith('Start Atelier Nord')), 'the menu has it too (and no starting again: nothing is edited): ' + items.join(' / '));
await menu(p, 'restore');
await p.waitForTimeout(800);
check(await hasLine(p, '<!-- mine -->'), 'Restore brings back the edited code');

// a second reload without editing still finds the last code (a pristine example never overwrites it)
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
check((await noticeText()).includes('Bring back my last code'), 'two reloads later the last code is still there');
await p.click('[role="status"] button:has-text("Bring back my last code")');
await p.waitForTimeout(800);
check(await hasLine(p, '<!-- mine -->'), 'the message\u2019s own button works too');

// Start again puts the example back, with Undo
await menu(p, 'reset');
await p.waitForTimeout(800);
check(!(await hasLine(p, '<!-- mine -->')) && (await noticeText()).includes('Undo'), 'Start Atelier Nord again puts the example back, and offers Undo');
await p.click('[role="status"] button:has-text("Undo")');
await p.waitForTimeout(800);
check(await hasLine(p, '<!-- mine -->'), 'Undo brings the edit back');

// --- a shared link still opens its code; picking an example then clears the address
// (only the #hash changes here, so there's nothing to load: the reload is what to wait for)
await p.goto(URL + '#code=' + Buffer.from('<p class="p-4">shared</p>').toString('base64url'), { waitUntil: 'commit' });
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(1200);
check((await hasLine(p, '<p class="p-4">shared</p>')) && !(await noticeText()).includes('fresh start'), 'a shared link opens its own code (no "fresh start")');
await p.goto(URL, { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);

// --- waiting for Run: changes wait, Run shows it
await menu(p, 'autorun');
await p.waitForSelector('section[aria-label="Result"] button[aria-label^="Run"]', { timeout: 3000 }).catch(() => {});
check((await p.isVisible('section[aria-label="Result"] button[aria-label="Run"]')) && (await noticeText()).includes('waits for Run'), 'the menu makes the result wait: Run appears over it');
await p.click('.cm-editor:visible .cm-content');
await p.keyboard.press('Control+End');
await p.keyboard.type('\n<p>later</p>', { delay: 10 });
await p.waitForTimeout(700);
check((await p.$('button[aria-label="Run (there are changes)"]')) !== null, 'Run shows there are changes waiting');
await p.click('button[aria-label="Run (there are changes)"]');
await p.waitForTimeout(700);
check((await p.$('section[aria-label="Result"] button[aria-label="Run"]')) !== null, 'Run runs them');
await menu(p, 'autorun');
await p.waitForSelector('button[aria-label^="Run"]', { state: 'detached', timeout: 3000 }).catch(() => {});
check((await p.$('button[aria-label^="Run"]')) === null, 'updating as you type again: no Run button');

// --- Fix all sits in the editor's status bar
await p.click('.cm-editor:visible .cm-content');
await p.keyboard.press('Control+A');
await p.keyboard.insertText('<p class="text-gray-500 bg-blue-500 p-4">x</p>');
await p.waitForTimeout(900);
const fixBtn = await p.$('section[aria-label="Code"] button:has-text("Fix all 2")');
check(!!fixBtn, 'two Tailwind CSS classes: the status bar offers Fix all 2');
await fixBtn?.click();
await p.waitForTimeout(500);
const fixed = await firstLine();
check(!fixed.includes('-500'), 'Fix all replaces them (' + fixed + ')');

// --- rotate only with a device
check((await p.$('button[aria-label^="Turn it"]')) === null, 'Desktop: no rotate button');
await p.click('[aria-label="Size"] button:text-is("Phone")');
check((await p.$('button[aria-label="Turn it on its side"]')) !== null, 'Phone: rotate shows up');
await p.click('[aria-label="Size"] button:text-is("Desktop")');

// --- kbach.css: opened from the menu; the line under it says what it is
await menu(p, 'css');
await p.waitForTimeout(300);
check(/The CSS Kbach makes from your classes/.test(await statusText()), 'kbach.css: the line under it says what it is');
await openFile(p, 'index.html');

// --- fits, at every width (full screen: one view at a time below 1024px, side by side from there)
for (const w of [320, 390, 700, 768, 1024, 1280, 1440]) {
  const layout = w < 1024 ? 'phone' : 'side by side';
  await p.setViewportSize({ width: w, height: 900 });
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  const measure = () => p.evaluate(() => {
    const header = document.querySelector('header');
    const hb = header.getBoundingClientRect();
    const rows = (el) => {
      const tops = new Set();
      for (const c of el.querySelectorAll('button, [role="switch"]')) {
        const r = c.getBoundingClientRect();
        if (r.width && c.offsetParent && !c.closest('[role="menu"]')) tops.add(Math.round(r.top + r.height / 2));
      }
      return tops.size;
    };
    const out = document.querySelector('section[aria-label="Result"]');
    const bar = out.firstElementChild;
    const over = [...header.querySelectorAll('*'), ...document.querySelectorAll('section[aria-label] *')].filter((e) => {
      // (the open files scroll sideways, as VS Code's tabs: one out of view isn't over the edge)
      if (e.closest('.cm-scroller, [role="menu"], iframe') || e.parentElement?.closest('[role="tablist"][aria-label="Files"]') || getComputedStyle(e).visibility === 'hidden') return false;
      const r = e.getBoundingClientRect();
      return r.width && (r.right > innerWidth + 0.5 || r.left < -0.5);
    }).map((e) => e.tagName + '.' + String(e.className).slice(0, 40));
    return {
      pageScroll: document.documentElement.scrollWidth - innerWidth,
      headerRows: rows(header),
      headerH: Math.round(hb.height),
      barRows: new Set([...bar.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => Math.round(x.getBoundingClientRect().top))).size,
      // the editor's tab bar (VS Code's: the open files and the file's buttons)
      editorBarRows: rows(document.querySelector('section[aria-label="Code"] [role="tablist"]').parentElement),
      over,
      split: getComputedStyle(document.querySelector('section[aria-label="Code"]').parentElement).flexDirection,
      // the example's name has room: shown whole, not cut short with …
      nameCut: (({ scrollWidth, clientWidth }) => scrollWidth > clientWidth + 1)(header.querySelector('.truncate.font-semibold')),
    };
  });
  let m = await measure();
  // a phone opens on the preview; the editor's bar is measured once Code is picked
  if (w < 1024) {
    await p.click('nav[aria-label="Playground view"] button:has-text("Code")');
    await p.waitForTimeout(300);
    const code = await measure();
    m = { ...m, editorBarRows: code.editorBarRows, over: [...m.over, ...code.over], pageScroll: Math.max(m.pageScroll, code.pageScroll) };
  }
  check(
    m.pageScroll <= 0 && m.over.length === 0 && m.headerRows === 1 && m.editorBarRows === 1 && !m.nameCut,
    w + 'px ' + layout + ': no overflow, header and editor bar on one row each, preview bar ' + m.barRows + ' row(s) ' + JSON.stringify(m),
  );
  await p.screenshot({ path: 'shots/layout-' + w + '.png' });
}

check(errors.length === 0, 'no page errors ' + errors.join(' | '));
await b.close();
finish();
