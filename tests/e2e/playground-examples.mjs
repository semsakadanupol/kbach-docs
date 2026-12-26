// Every playground example, end to end in Chromium, plus Kbach help inside the script editor.
import { readFileSync } from 'fs';
import { strFromU8, unzipSync } from 'fflate';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
const p = await ctx.newPage();
const errors = pageErrors(p);
await p.goto('http://localhost:5176/playground', { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content');
await p.waitForTimeout(1200);

const frame = () => p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
const inCanvas = async (fn, arg) => {
  for (let i = 0; i < 50; i++) {
    try {
      return await frame().evaluate(fn, arg);
    } catch {
      await p.waitForTimeout(100);
    }
  }
};
// the editor's status bar: its problem count covers unknown classes in the HTML
const status = () => p.$eval('section[aria-label="Code"] button[title$="problems"], section[aria-label="Code"] button[title="No problems"]', (e) => e.textContent.replace(/\s+/g, ''));
const consoleErrors = () => p.$eval('button:has-text("Console")', (e) => e.querySelector('.bg-red-6')?.textContent ?? '0');
// the playground's first example (Aurora), opened fresh
const load = async () => {
  await p.goto('about:blank');
  await p.goto('http://localhost:5176/playground?examples#example=aurora', { waitUntil: 'networkidle' });
  await p.waitForSelector('.cm-content');
  await p.waitForTimeout(1500);
};

await load();
const problems = await status();
check(problems === '⚠0✕0problems' && (await consoleErrors()) === '0', 'Aurora: every class is a Kbach class and the script runs without errors (' + problems + ')');
// its parts are files of their own: script.js imports them, and the custom elements draw
const parts = await inCanvas(() => ({ header: !!document.querySelector('site-header header'), cards: document.querySelectorAll('feature-card').length, prices: document.querySelectorAll('price-card h3').length }));
check(parts.header && parts.cards > 0 && parts.prices === 3, 'Aurora: its components (components/*.js) load and draw ' + JSON.stringify(parts));
// on a phone: the links hide behind the menu button, which opens them
await p.click('button[aria-label="Phone"]');
await p.waitForTimeout(900);
const menuState = () => inCanvas(() => ({ button: !!document.querySelector('[data-menu]').offsetParent, open: !!document.querySelector('[data-links]').offsetParent, expanded: document.querySelector('[data-menu]').getAttribute('aria-expanded') }));
const closed = await menuState();
await frame().click('[data-menu]');
await p.waitForTimeout(300);
const opened = await menuState();
check(closed.button && !closed.open && opened.open && opened.expanded === 'true', 'Aurora on a phone: the menu button opens the links ' + JSON.stringify({ closed, opened }));
await p.click('button[aria-label="Desktop"]');
await p.waitForTimeout(900);
check(!(await menuState()).button, 'Aurora on a desktop: no menu button (the links are in the bar)');
// Download: a .zip, each file on its own, the example's folders kept
await p.click('button[aria-label="More"]');
const download = p.waitForEvent('download');
await p.click('[role="menuitem"]:has-text("Download")');
const zipFile = await download;
const zipped = Object.fromEntries(Object.entries(unzipSync(readFileSync(await zipFile.path()))).map(([k, v]) => [k, strFromU8(v)]));
const saved = zipped['aurora/index.html'] ?? '';
check(
  zipFile.suggestedFilename() === 'aurora.zip' && ['index.html', 'kbach.config.js', 'kbach.css', 'script.js', 'style.css', 'README.md', 'components/price-card.js', 'lib/typewriter.js'].every((f) => ('aurora/' + f) in zipped),
  'Aurora: Download gives aurora.zip, its files and folders apart: ' + Object.keys(zipped).join(', '),
);
check(saved.includes('<link rel="stylesheet" href="kbach.css" />') && saved.includes('<link rel="stylesheet" href="style.css" />') && saved.includes('<script src="kbach.config.js"></script>') && saved.includes('<script type="module" src="script.js"></script>') && zipped['aurora/kbach.config.js'].includes('window.kbachConfig = {'), 'Aurora: index.html loads kbach.css, style.css, kbach.config.js (window.kbachConfig) and script.js, each a file of its own');
// kbach.css is the generated CSS, the same as the kbach.css tab
await p.click('[role="tablist"][aria-label="Files"] [role="tab"]:has-text("kbach.css")');
await p.waitForTimeout(300);
await p.click('section[aria-label="Code"] button[aria-label="Copy code"]');
await p.waitForTimeout(200);
const tabCss = (await p.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
const zipCss = zipped['aurora/kbach.css'];
check(zipCss.startsWith('/* kbach:start */') && zipCss.includes('.bg-canvas') && zipCss.trimEnd() === tabCss.trimEnd(), 'Aurora: the zip’s kbach.css is the generated CSS, exactly the kbach.css tab (' + zipCss.length + ' bytes, .bg-canvas in it)');
check(!zipped['aurora/style.css'].includes('.bg-canvas') && zipped['aurora/style.css'].includes('padding: 1.5rem'), 'Aurora: style.css is only the preview’s page basics');
await p.click('[role="tablist"][aria-label="Files"] [role="tab"]:has-text("index.html")');

// Kbach help in the script editor: completion and checks inside classList.add('…')
await p.click('button[role="tab"]:has-text("script")');
await p.click('.cm-editor:visible .cm-content');
await p.keyboard.press('Control+End');
await p.keyboard.type("\nbutton.classList.add('bg-ro", { delay: 30 });
await p.waitForSelector('.cm-tooltip-autocomplete li', { timeout: 4000 }).catch(() => {});
const opts = await p.$$eval('.cm-tooltip-autocomplete li', (ls) => ls.slice(0, 3).map((l) => l.textContent));
check(opts[0]?.startsWith('bg-rose-'), 'script: typing in classList.add(\'…\') offers Kbach classes (' + opts.join(', ') + ')');
await p.keyboard.press('Escape');
await p.keyboard.type("', 'text-blue-500');", { delay: 10 });
await p.waitForSelector('.cm-editor:visible .cm-lintRange-warning', { timeout: 4000 }).catch(() => {});
const flagged = await p.$$eval('.cm-editor:visible .cm-lintRange-warning', (els) => els.map((e) => e.textContent));
check(flagged.includes('text-blue-500') && flagged.includes('bg-ro'), 'script: unknown classes in classList.add are underlined (' + flagged.join(', ') + ')');
await p.keyboard.type('\ndocument.query', { delay: 30 });
await p.waitForSelector('.cm-tooltip-autocomplete li', { timeout: 4000 }).catch(() => {});
const domOpts = await p.$$eval('.cm-tooltip-autocomplete li', (ls) => ls.map((l) => l.textContent));
check(domOpts.includes('querySelector'), 'script: document. offers DOM methods (' + domOpts.slice(0, 3).join(', ') + ' …)');
await p.keyboard.press('Escape');

// wrapping: every row break is at a space, and continuation rows sit under the code
await p.click('button[role="tab"]:has-text("index.html")');
await p.click('button[aria-label="Wrap long lines"]'); // remembered across the reload below
await load();
const breaks = await p.evaluate(() => {
  const bad = [];
  let wrapped = 0;
  const r = document.createRange();
  for (const line of document.querySelectorAll('.cm-editor:not(.hidden) .cm-line')) {
    if (!line.offsetParent) continue;
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    let lastTop = null;
    let prevChar = '';
    // (a token near a row's width, a long URL, may break inside: the editor lets it, so it can't run off the side)
    const text = line.textContent;
    const rowWidth = line.getBoundingClientRect().width;
    let at = 0;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (let i = 0; i < n.length; i++, at++) {
        r.setStart(n, i);
        r.setEnd(n, i + 1);
        const box = r.getBoundingClientRect();
        const top = Math.round(box.top);
        if (lastTop !== null && top > lastTop + 2) {
          wrapped++;
          const token = (text.slice(0, at).match(/\S*$/)[0] + text.slice(at).match(/^\S*/)[0]).length;
          if (prevChar !== ' ' && token * box.width < rowWidth * 0.6) bad.push(prevChar + '|' + n.data[i]);
        }
        lastTop = top;
        prevChar = n.data[i];
      }
    }
  }
  return { wrapped, bad };
});
check(breaks.wrapped > 0 && breaks.bad.length === 0, 'wrap: ' + breaks.wrapped + ' row breaks, all at a space' + (breaks.bad.length ? ' (bad: ' + breaks.bad.join(' ') + ')' : ''));
await p.click('button[aria-label="Wrap long lines"]');

// the right edge: a fade sits at the scroller's right, clear of the scrollbar
const edge = await p.evaluate(() => {
  const ed = document.querySelector('.cm-editor:not([class*="hidden"])');
  const s = ed.querySelector('.cm-scroller');
  const fade = ed.querySelector('.cm-kb-edge');
  const fr = fade.getBoundingClientRect();
  // the editor draws its own scrollbar at the right edge: the fade ends where it starts
  const vbar = ed.querySelector('.cm-kb-vbar');
  const barLeft = getComputedStyle(vbar).display === 'none' ? s.getBoundingClientRect().right : vbar.getBoundingClientRect().left;
  return { fadeRight: Math.round(fr.right), scrollbarLeft: Math.round(barLeft), width: Math.round(fr.width) };
});
check(edge.width >= 20 && Math.abs(edge.fadeRight - edge.scrollbarLeft) <= 1, 'edge: the fade ends where the scrollbar begins (' + JSON.stringify(edge) + ')');

check(errors.length === 0, 'no docs-page errors ' + errors.join(' | '));
await b.close();
finish();
