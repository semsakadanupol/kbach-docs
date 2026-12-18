// Nothing on a page moves by itself while it loads (PageSpeed's "layout shift culprits",
// 2026-12-18): the fonts are held back here, as on a slow phone, so the page is first drawn in the
// reader's own fonts (src/styles/fonts.css sizes those to match), and the playground starts in the
// layout it keeps.
import { chromium } from 'playwright';
let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const BASE = 'http://localhost:5176';
const MOST = 0.03; // (0.1 is where PageSpeed starts to complain; the headline alone was 0.105)
const b = await chromium.launch();

async function shifts(path, width, height) {
  const ctx = await b.newContext({ viewport: { width, height } });
  const p = await ctx.newPage();
  await p.route('**/fonts/*.woff2', async (route) => {
    await new Promise((r) => setTimeout(r, 1200));
    await route.continue().catch(() => {});
  });
  await p.addInitScript(() => {
    window.__shifts = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__shifts.push({ value: e.value, what: e.sources.map((s) => (s.node?.textContent ?? '').trim().slice(0, 24)).slice(0, 3) });
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await p.goto(BASE + path);
  const before = await p.evaluate(() => {
    const h1 = document.querySelector('h1')?.getBoundingClientRect();
    return { h1: h1 && Math.round(h1.height), late: !document.fonts.check('16px Geist') };
  });
  await p.evaluate(async () => {
    await document.fonts.ready;
  });
  await p.waitForTimeout(1500);
  const after = await p.evaluate(() => ({ list: window.__shifts, h1: Math.round(document.querySelector('h1')?.getBoundingClientRect().height ?? 0) }));
  const total = after.list.reduce((sum, s) => sum + s.value, 0);
  after.list.sort((x, y) => y.value - x.value);
  await ctx.close();
  return { total, worst: JSON.stringify(after.list[0] ?? null), before, after };
}

const jobs = ['/', '/introduction', '/installation', '/theme-colors', '/playground'].flatMap((path) => [[path, 360, 740], [path, 412, 823], [path, 1350, 940]]);
await Promise.all(
  [0, 1, 2].map(async () => {
    while (jobs.length) {
      const [path, width, height] = jobs.shift();
      const r = await shifts(path, width, height);
      check(r.total <= MOST, path + ' at ' + width + 'px moves ' + r.total.toFixed(4) + (r.total > MOST ? ': ' + r.worst : ''));
      if (path === '/') check(r.before.h1 === r.after.h1, path + ' at ' + width + 'px: the headline is as tall before its font arrives (' + r.before.h1 + ') as after (' + r.after.h1 + ')');
    }
  }),
);

// every letter of the headline is in its own little font (scripts/fonts.py makes it)
const page = await b.newPage();
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
const missing = await page.evaluate(() => {
  const face = [...document.fonts].find((f) => f.family.includes('Fraunces Hero'));
  const has = (face?.unicodeRange ?? '').split(',').flatMap((r) => {
    const [from, to] = r.trim().replace(/^U\+/i, '').split('-').map((x) => parseInt(x, 16));
    return Array.from({ length: (to ?? from) - from + 1 }, (_, i) => String.fromCharCode(from + i));
  });
  return [...new Set(document.querySelector('h1').textContent)].filter((c) => !has.includes(c));
});
check(missing.length === 0, 'the headline’s font has all its letters' + (missing.length ? ': run `python scripts/fonts.py`, missing ' + JSON.stringify(missing) : ''));

await b.close();
process.exit(failures ? 1 : 0);
