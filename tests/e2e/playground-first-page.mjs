// The preview's first moments: an HTML page has Kbach's CSS from its first frame until the CDN
// script's own rules take over, so nothing jumps; and what the first page doesn't need loads later.
import { chromium } from 'playwright';
import { check, finish } from './check.js';

const URL = 'http://localhost:5176/playground';
// the preview loads the CDN script this site serves (public/kbach), so its engine comes from there
const ENGINE = '**/kbach/kbach_core_engine_bg.wasm';
const b = await chromium.launch();
const canvas = (p) => p.frameLocator('iframe[title="Playground canvas"]');
const firstCss = (p) => canvas(p).locator('#kb-first').count();
/** Whether the example's bar (drawn by its <site-header> component, a file of its own) is laid out by its classes (flex) or not (block). */
const barDisplay = (p) => canvas(p).locator('[data-bar] > div').evaluate((el) => getComputedStyle(el).display);

async function open(width, height, before) {
  const ctx = await b.newContext({ viewport: { width, height } });
  const p = await ctx.newPage();
  const errors = [];
  const urls = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('response', async (r) => {
    if (r.url().startsWith('http://localhost:5176/') && r.url().endsWith('.js')) urls.push(await r.text().catch(() => ''));
  });
  await before?.(p);
  return { p, ctx, errors, loaded: (text) => urls.some((t) => t.includes(text)) };
}

// --- nothing moves in the preview while Kbach's engine is on its way there
for (const [width, height] of [[412, 823], [1350, 940]]) {
  let answer;
  const engine = new Promise((resolve) => (answer = resolve));
  const { p, ctx, errors } = await open(width, height, async (p) => {
    await p.route(ENGINE, async (route) => {
      await engine;
      await route.continue().catch(() => {});
    });
    // (in every frame: the preview's own shifts are what's measured)
    await p.addInitScript(() => {
      window.__shift = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__shift += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
  });
  await p.goto(URL);
  await canvas(p).locator('h1').waitFor({ timeout: 30000 });
  check((await barDisplay(p)) === 'flex' && (await firstCss(p)) === 1, width + 'px: the page is styled before the CDN’s engine arrives');
  // (where things are, not only the browser's own shift count: that missed a jump of 120px in here)
  const places = () =>
    canvas(p).locator('body').evaluate((body) =>
      ['[data-bar] > div', 'main', 'h1', '#product', '#features', '#pricing'].map((s) => {
        const el = body.querySelector(s);
        return s + ' ' + [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight].join(',');
      }).join(' | '),
    );
  // (the example's fonts come from Google Fonts: once they're in, only Kbach is left to move things)
  await canvas(p).locator('body').evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  const before = await places();
  await canvas(p).locator('body').evaluate(() => (window.__shift = 0));
  answer();
  await canvas(p).locator('#kb-first').waitFor({ state: 'detached', timeout: 20000 });
  check((await barDisplay(p)) === 'flex', width + 'px: then by the CDN script’s own rules');
  const after = await places();
  check(before === after, width + 'px: everything is where it was' + (before === after ? '' : '\n     ' + before + '\n     ' + after));
  // (two frames: a shift is reported after the frame that moved)
  const moved = await canvas(p).locator('body').evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => done(window.__shift), 50)))));
  check(moved < 0.01, width + 'px: the preview moves ' + moved.toFixed(4));
  check(errors.length === 0, width + 'px: no errors ' + errors.join(' | '));
  await ctx.close();
}

// --- the preview doesn't hide a CDN script that fails, or a page without one
{
  const { p, ctx } = await open(1200, 900, (p) => p.route(ENGINE, (route) => route.abort()));
  await p.goto(URL);
  await canvas(p).locator('h1').waitFor({ timeout: 30000 });
  await canvas(p).locator('#kb-first').waitFor({ state: 'detached', timeout: 20000 });
  check((await barDisplay(p)) === 'block', 'the engine can’t load: the page shows unstyled, as it would anywhere');
  await ctx.close();
}
// --- what the first page doesn't need comes later
{
  const { p, ctx, errors, loaded } = await open(1200, 900);
  await p.goto(URL, { waitUntil: 'networkidle' });
  await canvas(p).locator('h1').waitFor({ timeout: 30000 });
  check(!loaded('src_exports, {'), '@kbach/react’s bundle isn’t loaded for an HTML page');
  const before = await p.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).length);
  await p.locator('button[aria-haspopup="dialog"]').filter({ hasText: 'Aurora' }).click();
  const gallery = p.getByRole('dialog', { name: 'Examples' });
  await gallery.waitFor({ timeout: 10000 });
  const after = await p.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).length);
  check(after > before, 'the other examples load with the gallery (' + before + ' scripts, then ' + after + ')');
  check(await gallery.getByText('All 3').isVisible(), 'the three HTML ones are there');
  check(errors.length === 0, 'no errors ' + errors.join(' | '));
  await ctx.close();
}
{
  const { p, ctx, errors } = await open(1200, 900);
  await p.goto(URL + '#example=lumen', { waitUntil: 'networkidle' });
  await p.locator('button[aria-haspopup="dialog"]').filter({ hasText: 'Lumen' }).waitFor({ timeout: 20000 });
  check(errors.length === 0, 'a link to an example opens it, first time ' + errors.join(' | '));
  await ctx.close();
}
{
  // the examples' file can't load: the playground opens anyway, and the gallery says so
  const { p, ctx } = await open(1200, 900);
  await p.goto(URL, { waitUntil: 'networkidle' });
  await canvas(p).locator('h1').waitFor({ timeout: 30000 });
  await p.route('**/_next/static/chunks/**', (route) => route.abort());
  await p.locator('button[aria-haspopup="dialog"]').filter({ hasText: 'Aurora' }).click();
  await p.getByText('The examples didn’t load').waitFor({ timeout: 15000 });
  check((await p.getByRole('dialog', { name: 'Examples' }).count()) === 0, 'examples that can’t load: a note, no empty gallery');
  await p.unroute('**/_next/static/chunks/**');
  await ctx.close();
}

await b.close();
finish();
