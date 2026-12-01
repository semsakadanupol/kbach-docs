// A mouse drags a scroll-snap row (2026-12-01, the user: "Scroll snap section add mouse grab for
// pc"), in real Chromium:
// - the Interactivity page's example (a docs preview, lib/dragScroll.ts): an open hand over it, a
//   drag scrolls it and the release settles on a card
// - the script that page prints for a reader's own page, run as copied, on a plain page: the same,
//   and a click on a button in a card still works while a drag that starts on it doesn't click
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const b = await chromium.launch();

// the snap points of a row: where each card's center lines up with the row's (scroll-snap-align: center)
const snapState = (sel) => (el) => {
  const r = typeof sel === 'string' ? document.querySelector(sel) : el;
  const box = r.getBoundingClientRect();
  const points = [...r.children].map((c) => {
    const cb = c.getBoundingClientRect();
    return Math.max(0, Math.min(r.scrollWidth - r.clientWidth, Math.round(cb.left - box.left + r.scrollLeft + cb.width / 2 - r.clientWidth / 2)));
  });
  return { left: Math.round(r.scrollLeft), points };
};
const onPoint = (s) => s.points.some((pt) => Math.abs(pt - s.left) <= 2);

// --- the docs preview
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
await p.goto('http://localhost:5176/interactivity#scroll-snap', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
const row = p.locator('[data-preview-canvas] [data-drag-scroll]').first();
await row.scrollIntoViewIfNeeded();
await p.waitForTimeout(500);
check((await row.evaluate((el) => getComputedStyle(el).cursor)) === 'grab', 'the example row shows an open hand (cursor-grab)');
const box = await row.boundingBox();
const state = () => row.evaluate(snapState(null));
const drag = async (dx) => {
  const y = box.y + box.height / 2;
  const x0 = box.x + box.width / 2;
  await p.mouse.move(x0, y);
  await p.mouse.down();
  for (let i = 1; i <= 10; i++) await p.mouse.move(x0 + (dx * i) / 10, y);
  await p.mouse.up();
  await p.waitForTimeout(1000);
  return state();
};
const a = await drag(-260);
check(a.left > 0 && onPoint(a), 'docs preview: a mouse drag scrolls the row and it settles on a card (' + a.left + ', cards at ' + a.points.join(', ') + ')');
const back = await drag(320);
check(back.left < a.left && onPoint(back), 'docs preview: a drag back settles on a card again (' + back.left + ')');
check(!(await p.evaluate(() => getSelection().toString())), 'docs preview: dragging selects no text');

// --- the script the page prints, as a reader copies it
const md = readFileSync(new URL('../../content/interactivity.md', import.meta.url), 'utf-8');
const script = /```html\r?\n(<script>[\s\S]*?<\/script>)\r?\n```/.exec(md)?.[1];
check(!!script, 'the page prints the drag script');
// (the content centered, so the button is in the middle of its card, where a drag from it stays on screen)
const card = (n, extra = '') => '<div style="flex:none;width:80%;height:120px;scroll-snap-align:center;background:#0ea5e9;display:grid;place-items:center">' + n + extra + '</div>';
const q = await b.newPage({ viewport: { width: 800, height: 400 } });
// (the snapping in a stylesheet, as Kbach's snap-x snap-mandatory classes have it: the script turns
// it off inline while dragging and clears that again)
await q.setContent(
  '<!doctype html><html><body style="margin:0;padding:24px"><style>.row{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;user-select:none;width:500px}</style>' +
    '<div id="row" data-drag-scroll class="row">' + card(1, ' <button id="btn" onclick="window.clicks=(window.clicks||0)+1">btn</button>') + card(2) + card(3) + card(4) + '</div>' +
    script + '</body></html>',
);
const qb = await q.locator('#row').boundingBox();
const qState = () => q.locator('#row').evaluate(snapState(null));
const qDrag = async (x0, dx) => {
  await q.mouse.move(x0, qb.y + 60);
  await q.mouse.down();
  for (let i = 1; i <= 10; i++) await q.mouse.move(x0 + (dx * i) / 10, qb.y + 60);
  await q.mouse.up();
  await q.waitForTimeout(900);
  return qState();
};
const s1 = await qDrag(qb.x + 400, -300);
check(s1.left > 0 && onPoint(s1), "the page's script: a drag scrolls the row and it settles on the nearest card (" + s1.left + ', cards at ' + s1.points.join(', ') + ')');
await q.evaluate(() => (document.getElementById('row').scrollLeft = 0));
await q.waitForTimeout(400);
await q.click('#btn');
check((await q.evaluate(() => window.clicks)) === 1, "the page's script: a click on a button in a card still clicks it");
const bb = await q.locator('#btn').boundingBox();
const s2 = await qDrag(bb.x + 5, -200);
const clicks2 = await q.evaluate(() => window.clicks);
check(clicks2 === 1 && s2.left > 0, "the page's script: a drag that starts on the button scrolls and doesn't click it (" + JSON.stringify({ clicks: clicks2, left: s2.left }) + ')');

// a slow drag, held before letting go (2026-12-01, the user: "so buggy when am hold long not quick
// swap"): the row glides back to the nearest card, not a jump in one frame
const slowGlide = async (page, rowLocator, readLeft) => {
  const rb = await rowLocator.boundingBox();
  const y = rb.y + rb.height / 2;
  let x = rb.x + rb.width * 0.7;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 0; i < 40; i++) {
    x -= 2;
    await page.mouse.move(x, y);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(400);
  const held = await readLeft();
  await page.mouse.up();
  await page.waitForTimeout(40);
  const soon = await readLeft();
  await page.waitForTimeout(1000);
  return { held, soon, end: await readLeft() };
};
await q.evaluate(() => (document.getElementById('row').scrollLeft = 0));
await q.waitForTimeout(500);
const qg = await slowGlide(q, q.locator('#row'), () => q.evaluate(() => document.getElementById('row').scrollLeft));
const qEnd = await qState();
check(qg.held > 40 && qg.soon > 2 && qg.soon < qg.held && onPoint(qEnd), "the page's script: let go after a slow, held drag, the row glides back to the card, no jump (" + JSON.stringify(qg) + ')');
await row.evaluate((el) => (el.scrollLeft = 0));
await p.waitForTimeout(500);
const pg = await slowGlide(p, row, () => row.evaluate((el) => el.scrollLeft));
const pEnd = await state();
check(pg.held > 40 && pg.soon > 2 && pg.soon < pg.held && onPoint(pEnd), 'docs preview: the same, it glides back, no jump (' + JSON.stringify(pg) + ')');

await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
