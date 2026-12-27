// The "Web only" marks in the reference tables: worked out from the engine's
// React Native output (src/reference/native.ts), so a class that does nothing
// on a phone says so, one that works doesn't, and a table where nothing works
// says it once instead of on every row.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { check, finish } from './check.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));

/** Each table on the page: its rows (class, marked?) and whether it has the all-web note. */
const tables = () =>
  p.evaluate(() =>
    [...document.querySelectorAll('article [data-class-table] table')].map((t) => {
      const box = t.parentElement;
      return {
        note: [...box.querySelectorAll('[data-works-in] p > span')].some((s) => s.textContent === 'Web only'),
        browsers: box.querySelector('[data-works-in]')?.innerText.replace(/\s+/g, ' ') ?? '',
        rows: [...t.querySelectorAll('tbody tr')].map((tr) => {
          const cell = tr.querySelector('td');
          const mark = cell.querySelector('span[title]');
          return { cls: cell.firstChild?.textContent?.trim() || cell.textContent.replace('Web only', '').trim(), marked: !!mark };
        }),
      };
    }),
  );
// the engine has filled every row, and folded tables are open (a row past the 8th isn't drawn until then)
const waitForEngine = async () => {
  await p.waitForFunction(() => !document.querySelector('article table [aria-label="Loading"]'), null, { timeout: 15000 });
  for (const more of await p.$$('article [data-class-table] button:has-text("Show all")')) await more.click();
  await p.waitForTimeout(200);
};

// --- a page with both kinds
await p.goto(BASE + '/flexbox', { waitUntil: 'networkidle' });
await waitForEngine();
let all = (await tables()).flatMap((t) => t.rows);
const row = (cls) => all.find((r) => r.cls === cls);
check(row('flex-row') && !row('flex-row').marked, 'flex-row works on React Native: no mark');
check(row('gap-4') && !row('gap-4').marked, 'gap-4: no mark');
check(row('justify-between') && !row('justify-between').marked, 'justify-between: no mark');
const orderTable = (await tables()).find((t) => t.rows.some((r) => r.cls === 'order-1'));
check(orderTable?.note, 'order-1 (React Native has no order): its table is noted Web only');

// --- a table where nothing works on a phone: one note, no per-row marks
await p.goto(BASE + '/grid', { waitUntil: 'networkidle' });
await waitForEngine();
let ts = await tables();
const grid = ts.find((t) => t.rows.some((r) => r.cls === 'grid-cols-3'));
check(grid?.note && grid.rows.every((r) => !r.marked), 'the grid-cols table says "Web only" once, above it, not on each row');

// --- a whole page of web-only classes
await p.goto(BASE + '/filters', { waitUntil: 'networkidle' });
await waitForEngine();
ts = await tables();
check(ts.length > 3 && ts.every((t) => t.note), 'every table on Filters carries the web-only note (' + ts.length + ' tables)');

// --- values React Native can't read count as web only
await p.goto(BASE + '/spacing', { waitUntil: 'networkidle' });
await waitForEngine();
all = (await tables()).flatMap((t) => t.rows);
check(row('p-4') && !row('p-4').marked, 'p-4: no mark');
check(row('ps-4')?.marked, 'ps-4 (a "16px" string React Native ignores) is marked Web only');

// --- the browsers, from MDN's data (scripts/browser-support.mjs)
const support = JSON.parse(readFileSync(new URL('../../src/reference/support.generated.json', import.meta.url), 'utf8'));
check((await tables()).every((t) => /Every browser/.test(t.browsers)), 'padding and margin work in every browser');
await p.goto(BASE + '/ready-made-animations', { waitUntil: 'networkidle' });
const view = support.list.find((g) => g.classes.includes('animate-on-view'));
const onView = (await tables()).find((t) => t.rows.some((r) => r.cls === 'animate-on-view'));
check(onView.browsers.includes(`Safari ${view.safari}+`) && onView.browsers.includes(`Firefox ${view.firefox}+`), 'animate-on-view says from which versions (' + onView.browsers + ')');
check((await p.locator('[data-crumbs]').innerText()).includes('Web only'), 'a page where nothing works on a phone says so beside its name');
await p.goto(BASE + '/borders', { waitUntil: 'networkidle' });
const corners = (await tables()).find((t) => t.rows.some((r) => r.cls === 'corner-squircle'));
check(support.list.find((g) => g.classes.includes('corner-squircle')).firefox !== null || corners.browsers.includes('Not Firefox'), 'corner-* says which browser is missing (' + corners.browsers + ')');
check(!(await p.locator('[data-crumbs]').innerText()).includes('Web only'), 'a page with classes for phones has no mark beside its name');
await p.goto(BASE + '/browser-support', { waitUntil: 'networkidle' });
const listed = await p.locator('[data-support-list] li').count();
check(listed === support.list.length && listed > 10, 'the Browser support page lists every one of them (' + listed + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
