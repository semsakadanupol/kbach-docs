// The reference tables on a phone and under a finger (2026-12-01), in real Chromium:
// - below sm each row is stacked, the class above its CSS at the full width, so short values aren't
//   cut ("touch-ac…" before); the header row, which lined up nothing then, is hidden
// - the "Web only" badge stays on one line ("Web / only" before)
// - the arrow that opens a long value answers a tap in a 44px area around its 24px look, and a tap
//   on the text opens it and closes it again; text dragged over to copy leaves it as it is
import { chromium } from 'playwright';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const b = await chromium.launch();

// --- a phone
const phone = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
await phone.goto('http://localhost:5176/interactivity#touch-action', { waitUntil: 'networkidle' });
await phone.waitForTimeout(1800);
const table = phone.locator('[data-class-table]').filter({ hasText: 'touch-auto' }).first();
await table.scrollIntoViewIfNeeded();
await phone.waitForTimeout(500);
const layout = await table.evaluate((el) => {
  const row = el.querySelector('tbody tr');
  const [cls, css] = row.querySelectorAll('td');
  const badge = [...el.querySelectorAll('p span')].find((s) => s.textContent === 'Web only');
  return {
    headerShown: getComputedStyle(el.querySelector('thead')).display !== 'none',
    stacked: css.getBoundingClientRect().top >= cls.getBoundingClientRect().bottom - 1,
    cssWidth: Math.round(css.getBoundingClientRect().width),
    tableWidth: Math.round(el.getBoundingClientRect().width),
    cut: [...el.querySelectorAll('tbody td:last-child span.block')].filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => s.textContent),
    badgeLines: badge ? Math.round(badge.getBoundingClientRect().height / parseFloat(getComputedStyle(badge).lineHeight)) : null,
  };
});
check(!layout.headerShown && layout.stacked, 'phone: each row is stacked, the class above its CSS, no header row ' + JSON.stringify({ header: layout.headerShown, stacked: layout.stacked }));
check(layout.cssWidth > layout.tableWidth * 0.8, 'phone: the CSS has the full width of the table (' + layout.cssWidth + ' of ' + layout.tableWidth + ')');
check(layout.cut.length === 0, 'phone: no touch-action value is cut off ' + JSON.stringify(layout.cut));
check(layout.badgeLines === 1, 'phone: the "Web only" badge is one line (' + layout.badgeLines + ')');
// a long value on a phone (2026-12-01: its lines ran off the table's edge with no "…" and no arrow,
// the table still laid out as a table, wider than the screen): cut with "…", with its arrow, opens
await phone.goto('http://localhost:5176/transitions-animation', { waitUntil: 'networkidle' });
await phone.waitForTimeout(1800);
const longRow = phone.locator('[data-class-table] tbody tr').filter({ has: phone.locator('td:first-child', { hasText: /^transition$/ }) }).first();
await longRow.scrollIntoViewIfNeeded();
await phone.waitForTimeout(400);
const fit = await longRow.evaluate((tr) => {
  const table = tr.closest('[data-class-table]').getBoundingClientRect();
  const spans = [...tr.querySelectorAll('td:last-child span.block')];
  return {
    pastEdge: spans.some((s) => s.getBoundingClientRect().right > table.right + 1),
    cut: spans.some((s) => s.scrollWidth > s.clientWidth + 1),
    arrow: !!tr.querySelector('button[aria-expanded]'),
    pageWidth: document.documentElement.scrollWidth,
    screen: innerWidth,
  };
});
check(!fit.pastEdge && fit.cut && fit.arrow && fit.pageWidth <= fit.screen, 'phone: a long value stays inside the table, cut with "…" and its arrow, the page no wider than the screen ' + JSON.stringify(fit));
await longRow.locator('td:last-child span.block').first().tap();
await phone.waitForTimeout(300);
check((await longRow.locator('button[aria-expanded]').getAttribute('aria-expanded')) === 'true', 'phone: a tap on it opens the whole value');
await phone.close();

// --- a long value under a finger: transition's list of properties is cut off on a laptop too
const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, hasTouch: true })).newPage();
await p.goto('http://localhost:5176/transitions-animation', { waitUntil: 'networkidle' });
await p.waitForTimeout(1800);
const row = p.locator('[data-class-table] tbody tr').filter({ has: p.locator('td:first-child', { hasText: /^transition$/ }) }).first();
await row.scrollIntoViewIfNeeded();
await p.waitForTimeout(400);
const toggle = row.locator('button[aria-expanded]');
const expanded = () => toggle.getAttribute('aria-expanded');
check((await expanded()) === 'false', 'a long value starts folded, with its arrow');
const tb = await toggle.boundingBox();
// 18px from the arrow's middle: outside its 24px look, inside the 44px target
const hit = await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('button[aria-expanded]') !== null, [tb.x + tb.width / 2, tb.y + tb.height / 2 + 18]);
check(tb.width <= 26 && hit, 'the arrow looks 24px and answers a tap 18px from its middle (' + Math.round(tb.width) + 'px, ' + hit + ')');
await p.touchscreen.tap(tb.x + tb.width / 2 + 18, tb.y + tb.height / 2);
await p.waitForTimeout(300);
check((await expanded()) === 'true', 'a tap beside the arrow, in its 44px target, opens the value');
await p.touchscreen.tap(tb.x + tb.width / 2, tb.y + tb.height / 2);
await p.waitForTimeout(300);
check((await expanded()) === 'false', 'and a tap on the arrow closes it');
const text = await row.locator('td:last-child span.block').first().boundingBox();
await p.touchscreen.tap(text.x + 40, text.y + text.height / 2);
await p.waitForTimeout(300);
check((await expanded()) === 'true', 'a tap on the cut-off text opens it');
await p.touchscreen.tap(text.x + 40, text.y + text.height / 2);
await p.waitForTimeout(300);
check((await expanded()) === 'false', 'a tap on the open text closes it again');
// selecting text to copy it (a mouse dragged across it): no toggle
await p.touchscreen.tap(text.x + 40, text.y + text.height / 2);
await p.waitForTimeout(300);
const open = await row.locator('td:last-child span.block').first().boundingBox();
await p.mouse.move(open.x + 2, open.y + open.height / 2);
await p.mouse.down();
await p.mouse.move(open.x + 160, open.y + open.height / 2, { steps: 8 });
await p.mouse.up();
await p.waitForTimeout(300);
const selected = await p.evaluate(() => window.getSelection().toString());
check(selected.length > 5 && (await expanded()) === 'true', 'selecting the open text to copy it leaves it open (' + JSON.stringify(selected.slice(0, 30)) + ')');

await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
