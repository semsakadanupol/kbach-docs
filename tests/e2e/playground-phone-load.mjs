// A phone opens the playground on the preview, so it loads only what that needs: no code editor or
// TypeScript until Code is opened, the engine once, and one loading message from the first frame
// until the page shows.
import { chromium } from 'playwright';
import { check, finish } from './check.js';

const URL = 'http://localhost:5176/playground';
const b = await chromium.launch();

// the built page itself, its scripts off: a phone's layout on a phone, side by side on a wide window
const plain = await b.newContext({ javaScriptEnabled: false });
for (const [width, code, bar] of [[390, false, true], [720, true, false], [1200, true, false]]) {
  const p = await plain.newPage();
  await p.setViewportSize({ width, height: 800 });
  await p.goto(URL);
  const seen = {
    code: await p.locator('[data-pane="code"]').isVisible(),
    bar: await p.locator('[data-pane="phone-bar"]').isVisible(),
    text: await p.getByText('Loading the playground…').isVisible(),
  };
  check(seen.code === code && seen.bar === bar && seen.text, 'built page at ' + width + 'px: the right layout, with words ' + JSON.stringify(seen));
  if (width > 400) {
    const pane = await p.locator('[data-pane="output"]').boundingBox();
    const words = await p.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents([...document.querySelectorAll('p')].find((e) => e.textContent.startsWith('Loading the playground')));
      const r = range.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    check(words.x > pane.x && words.x < pane.x + pane.width && words.y > pane.y && words.y < pane.y + pane.height, 'built page at ' + width + 'px: the words are over the preview');
  }
}
await plain.close();

const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const p = await ctx.newPage();
const errors = [];
const urls = [];
p.on('pageerror', (e) => errors.push(String(e)));
p.on('request', (r) => r.url().startsWith('http://localhost:5176/') && urls.push(r.url()));
await p.goto(URL, { waitUntil: 'networkidle' });
await p.frameLocator('iframe[title="Playground canvas"]').locator('h1').waitFor({ timeout: 30000 });
check((await p.locator('.cm-editor').count()) === 0, 'no code editor while the preview is shown');
check(!urls.some((u) => u.endsWith('/ts/files.json')), 'TypeScript isn’t loaded');
// the site's own engine; the preview's CDN script fetches its copy from /kbach/
const engines = urls.filter((u) => u.includes('.wasm') && !u.includes('/kbach/')).length;
check(engines === 1, 'the engine is fetched once (' + engines + ')');
await p.getByText('Loading the playground…').waitFor({ state: 'detached', timeout: 5000 });
check(true, 'the loading words go once the page shows');

// Code: the editor comes, works, and changes the page
await p.getByRole('button', { name: /^Code/ }).tap();
await p.waitForSelector('.cm-content:visible', { timeout: 20000 });
check((await p.locator('.cm-content:visible').innerText()).includes('<!doctype html>'), 'Code opens index.html in the editor');
await p.locator('.cm-content:visible').evaluate((el) => el.focus());
await p.getByRole('button', { name: 'Preview' }).last().tap();
check(await p.locator('iframe[title="Playground canvas"]').isVisible(), 'Preview shows the page again');
check((await p.locator('.cm-editor').count()) > 0, 'and the editor stays (its undo history too)');

// from the inspector straight to the code, the first time the editor is needed
const q = await ctx.newPage();
q.on('pageerror', (e) => errors.push(String(e)));
await q.goto(URL, { waitUntil: 'networkidle' });
await q.frameLocator('iframe[title="Playground canvas"]').locator('h1').waitFor({ timeout: 30000 });
await q.getByRole('button', { name: 'Inspect' }).tap();
// (its corner: the middle of the first example's heading is a <span> in it)
await q.frameLocator('iframe[title="Playground canvas"]').locator('h1').tap({ position: { x: 4, y: 4 } });
// (the inspector's own button, in the preview's pane: the bar under it has a Code button too)
await q.locator('section[aria-label="Output"]').getByRole('button', { name: 'Code', exact: true }).tap();
await q.waitForSelector('.cm-content:visible', { timeout: 20000 });
await q.waitForFunction(() => (window.getSelection()?.toString() ?? '').includes('<h1'), null, { timeout: 10000 }).catch(() => {});
const picked = await q.evaluate(() => window.getSelection()?.toString() ?? '');
check(picked.includes('<h1'), 'Go to code waits for the editor, then selects the element (' + picked.slice(0, 30) + ')');

// Code opened before the preview is ready: the loading words don't sit over the code
const s = await ctx.newPage();
await s.route('**/*.wasm', () => {}); // (never answered: the preview can't start)
await s.goto(URL);
await s.getByRole('button', { name: /^Code/ }).tap();
await s.waitForSelector('.cm-content:visible', { timeout: 20000 });
check((await s.getByText('Loading the playground…').count()) === 0, 'Code opened early: no loading words over it');
await s.close();

check(errors.length === 0, 'no errors ' + errors.join(' | '));
await b.close();
finish();
