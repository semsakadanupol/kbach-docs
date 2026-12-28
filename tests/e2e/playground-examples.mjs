// Every playground example, end to end in Chromium, plus Kbach help inside the script editor.
import { readFileSync } from 'fs';
import { strFromU8, unzipSync } from 'fflate';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { menu, openFile, problemsText } from './studio.js';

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
const status = () => problemsText(p);
const consoleErrors = () => p.$eval('button:has-text("Console")', (e) => e.querySelector('.bg-red-6')?.textContent ?? '0');
// the playground's first example (Atelier Nord), opened fresh
const load = async () => {
  await p.goto('about:blank');
  await p.goto('http://localhost:5176/playground?examples#example=atelier', { waitUntil: 'networkidle' });
  await p.waitForSelector('.cm-content');
  await p.waitForTimeout(1500);
};

await load();
const problems = await status();
check(problems === 'No problems' && (await consoleErrors()) === '0', 'Atelier Nord: every class is a Kbach class and the script runs without errors (' + problems + ')');
// its parts are files of their own: script.js imports them, and the custom elements draw
const parts = await inCanvas(() => ({ cards: document.querySelectorAll('project-card h3').length, icons: document.querySelectorAll('project-card kb-icon svg').length }));
check(parts.cards === 6 && parts.icons === 6, 'Atelier Nord: its components (components/*.js) load and draw ' + JSON.stringify(parts));
// on a phone: the bar's links go, the page is one column
const layout = () => inCanvas(() => ({ links: !!document.querySelector('header nav').offsetParent, columns: getComputedStyle(document.getElementById('work-grid')).gridTemplateColumns.split(' ').length }));
await p.click('[aria-label="Size"] button:text-is("Phone")');
await p.waitForTimeout(900);
const small = await layout();
await p.click('[aria-label="Size"] button:text-is("Desktop")');
await p.waitForTimeout(900);
const large = await layout();
check(!small.links && small.columns === 1 && large.links && large.columns === 3, 'Atelier Nord: one column on a phone, three on a desktop ' + JSON.stringify({ small, large }));
// Download: a .zip, each file on its own, the example's folders kept
const download = p.waitForEvent('download');
await menu(p, 'download');
const zipFile = await download;
const zipped = Object.fromEntries(Object.entries(unzipSync(readFileSync(await zipFile.path()))).map(([k, v]) => [k, strFromU8(v)]));
const saved = zipped['atelier/index.html'] ?? '';
check(
  zipFile.suggestedFilename() === 'atelier.zip' && ['index.html', 'kbach.config.js', 'kbach.css', 'script.js', 'style.css', 'README.md', 'components/project-card.js', 'data/projects.js', 'lib/filter.js'].every((f) => ('atelier/' + f) in zipped),
  'Atelier Nord: Download gives atelier.zip, its files and folders apart: ' + Object.keys(zipped).join(', '),
);
check(saved.includes('<link rel="stylesheet" href="kbach.css" />') && saved.includes('<link rel="stylesheet" href="style.css" />') && saved.includes('<script src="kbach.config.js"></script>') && saved.includes('<script type="module" src="script.js"></script>') && zipped['atelier/kbach.config.js'].includes('window.kbachConfig = {'), 'Atelier Nord: index.html loads kbach.css, style.css, kbach.config.js (window.kbachConfig) and script.js, each a file of its own');
// kbach.css is the generated CSS, the same as the kbach.css tab
await openFile(p, 'kbach.css');
await p.waitForTimeout(300);
await p.click('section[aria-label="Code"] button[aria-label="Copy code"]');
await p.waitForTimeout(200);
const tabCss = (await p.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');
const zipCss = zipped['atelier/kbach.css'];
check(zipCss.startsWith('/* kbach:start */') && zipCss.includes('.bg-bone') && zipCss.trimEnd() === tabCss.trimEnd(), 'Atelier Nord: the zip’s kbach.css is the generated CSS, exactly the kbach.css tab (' + zipCss.length + ' bytes, .bg-bone in it)');
check(!zipped['atelier/style.css'].includes('.bg-bone') && zipped['atelier/style.css'].includes('padding: 1.5rem'), 'Atelier Nord: style.css is only the preview’s page basics');
await openFile(p, 'index.html');

// Kbach help in the script editor: completion and checks inside classList.add('…')
await openFile(p, 'script');
await p.click('.cm-editor:visible .cm-content');
await p.keyboard.press('Control+End');
await p.keyboard.type("\ngrid.classList.add('bg-ro", { delay: 30 });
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
await openFile(p, 'index.html');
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
await menu(p, 'wrap'); // (off: the edge is about long lines)
await p.waitForTimeout(300);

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
