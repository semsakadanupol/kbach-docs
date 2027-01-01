// Where the code and the result go (from the menu), waiting for Run, and turning the phone.
import { iconSvg } from 'kbach-icons';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { menu, menuEntries } from './studio.js';

const URL = 'http://localhost:5176/playground';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = pageErrors(p);
await p.goto(URL, { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(1000);

const box = (sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
/** where the code is, next to the preview */
const where = async () => {
  const c = await box('section[aria-label="Code"]');
  const o = await box('section[aria-label="Result"]');
  if (Math.abs(c.y - o.y) < 2) return c.x < o.x ? 'left' : 'right';
  if (Math.abs(c.x - o.x) < 2) return c.y < o.y ? 'top' : 'bottom';
  return 'overlapping ' + JSON.stringify({ c, o });
};
const pick = async (side) => {
  await menu(p, 'layout-' + side);
  await p.waitForTimeout(300);
};
const layouts = async () => (await menuEntries(p)).filter((i) => i.id.startsWith('layout-')).map((i) => i.id.slice(7));
const separatorTo = async (dx, dy) => {
  const h = await box('[role="separator"][aria-label="Resize the code and the result"]');
  await p.mouse.move(h.x + h.w / 2, h.y + h.h / 2);
  await p.mouse.down();
  await p.mouse.move(h.x + h.w / 2 + dx, h.y + h.h / 2 + dy, { steps: 6 });
  await p.mouse.up();
  await p.waitForTimeout(200);
};

// --- the default: the code on the left
check((await where()) === 'left', 'by default the code is on the left of the preview');
check((await layouts()).join() === 'right,top,bottom', 'the menu offers the other three places ' + (await layouts()));

// --- each layout puts the panes where it says
for (const [label, want] of [['right', 'right'], ['top', 'top'], ['bottom', 'bottom'], ['left', 'left']]) {
  await pick(label);
  check((await where()) === want, 'layout-' + label + ': the code goes ' + want + ' (' + (await where()) + ')');
}

// --- the code on the right: dragging the bar left makes the code wider
await pick('right');
const before = (await box('section[aria-label="Code"]')).w;
await separatorTo(-120, 0);
const after = (await box('section[aria-label="Code"]')).w;
check(after > before + 60, 'code on the right: dragging the bar left widens the code (' + Math.round(before) + ' → ' + Math.round(after) + ')');

// --- remembered on the next visit
await p.reload({ waitUntil: 'networkidle' });
await p.waitForTimeout(800);
check((await where()) === 'right', 'the layout is remembered on the next visit');

// --- a narrow window: one view at a time, so no layouts; the choice is kept for a wide one
await p.setViewportSize({ width: 700, height: 900 });
await p.waitForTimeout(400);
check((await p.isVisible('section[aria-label="Result"]')) && !(await p.isVisible('section[aria-label="Code"]')) && (await layouts()).length === 0, 'narrow: the result alone, with no layouts to pick');
await p.setViewportSize({ width: 1440, height: 900 });
await p.waitForTimeout(400);
check((await where()) === 'right', 'wide again: back to the code on the right');
await pick('left');

// --- waiting for Run says what it does
await menu(p, 'autorun');
await p.waitForTimeout(150);
const note = await p.$$eval('[role="status"]', (els) => els.map((e) => e.textContent).join(' | '));
check(/waits for Run/.test(note), 'it says what changes: ' + note);
await menu(p, 'autorun');

// --- rotate: a device turning, not the refresh arrows
await p.click('[aria-label="Size"] button:text-is("Phone")');
const shapes = (svg) => [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join();
const icon = await p.$eval('button[aria-label="Turn it on its side"] svg', (s) => s.innerHTML);
check(shapes(icon) === shapes(iconSvg('rotate-device')), 'the rotate button shows Kbach’s rotate-device icon');
await p.click('button[aria-label="Turn it on its side"]');
await p.waitForTimeout(600);
const frame = await box('iframe[title="Playground canvas"]');
check(frame.w > frame.h, 'and it turns the phone to landscape (' + Math.round(frame.w) + '×' + Math.round(frame.h) + ')');
await p.click('[aria-label="Size"] button:text-is("Desktop")');

// --- a phone: one pane at a time (the Code / Preview bar), so no layouts at all, in the header or ⋯
await p.setViewportSize({ width: 320, height: 760 });
await p.waitForTimeout(400);
check((await layouts()).length === 0, 'phone: no layouts in the menu');
const nameShown = await p.$eval('button[aria-haspopup="dialog"] .truncate.font-semibold', (n) => n.clientWidth >= 40);
check(nameShown, 'phone: the design’s name still shows beside Menu and Share');
const phoneItems = (await menuEntries(p)).map((i) => i.id);
check(['mode-react', 'mode-native', 'site-light', 'site-system'].filter((i) => phoneItems.includes(i)).length >= 3, 'phone: the menu has the other kinds and the site’s theme too: ' + phoneItems.join(' / '));
check((await p.isVisible('nav[aria-label="Playground view"]')) && !(await p.isVisible('[role="separator"][aria-label="Resize the code and the result"]')), 'phone: the Result / Code / Inspect bar instead of a splitter');
await p.setViewportSize({ width: 1440, height: 900 });
await p.waitForTimeout(400);
await p.screenshot({ path: 'shots/playground-panes.png' });
check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
