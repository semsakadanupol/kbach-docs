// Inspect as dev tools: the page's elements as a tree, tabs on a phone with the page shown as wide
// as the screen; Desktop's window resized by its edges or by typing; the Explorer's files scroll
// under "Kbach output" in a short window.
import { chromium } from 'playwright';
import { check, finish } from './check.js';
import { INSPECT, resultStill, withAllFiles } from './studio.js';

const URL = 'http://localhost:5176/playground';
const CANVAS = 'iframe[title="Playground canvas"]';
const PANEL = 'aside[aria-label="Inspect"]';
const ROW = PANEL + ' [role="treeitem"]';
const ON = ROW + '[aria-selected="true"]';
const b = await chromium.launch();

async function open(width, height, touch, kind) {
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  await withAllFiles(ctx);
  const p = await ctx.newPage();
  await p.goto(URL);
  await p.frameLocator(CANVAS).locator('h1').first().waitFor({ timeout: 30000 });
  if (kind) {
    await p.getByRole('button', { name: kind, exact: true }).first().click();
    await p.frameLocator(CANVAS).locator('[data-kbname]').first().waitFor({ timeout: 30000 });
  }
  await resultStill(p);
  return p;
}
const box = (p, s) => p.locator(s).first().boundingBox();
const pageSize = (p) => p.$eval(CANVAS, (e) => ({ w: parseInt(e.style.width), h: parseInt(e.style.height) }));

async function phone(kind) {
  const say = 'phone, ' + (kind ?? 'HTML') + ': ';
  const p = await open(390, 780, true, kind);
  await p.tap('nav[aria-label="Playground view"] button:has-text("Inspect")');
  await p.locator(ROW).nth(3).waitFor();
  await resultStill(p);
  const f = await box(p, CANVAS);
  check(f.width === 390 && f.height > 200, say + 'the page is as wide as the screen, not a small device (' + f.width + '×' + f.height + ')');

  // picked in the page: its styles
  const h1 = p.frameLocator(CANVAS).locator(kind ? '[data-kbname="Text"]:visible >> nth=2' : 'h1');
  const h = await h1.boundingBox();
  await p.touchscreen.tap(h.x + 20, h.y + 15);
  await p.locator(PANEL + ' h3:text-is("Classes")').waitFor();
  check((await p.getAttribute(PANEL + ' [role="tab"]:has-text("Styles")', 'aria-selected')) === 'true', say + 'a tap in the page shows the element’s styles');

  // and its place in the tree; picked there, the tree stays and the page shows it
  await p.tap(PANEL + ' [role="tab"]:has-text("Elements")');
  await p.locator(ON).waitFor();
  const [row, aside] = [await box(p, ON), await box(p, PANEL)];
  check(row.y >= aside.y && row.y + row.height <= aside.y + aside.height + 1 && row.height >= 44, say + 'Elements shows where it is, in rows a finger can hit');
  const side = await p.$eval(PANEL + ' [role="tree"]', (t) => {
    const was = t.scrollLeft;
    t.scrollLeft = 1e6;
    const ends = [...t.querySelectorAll('[data-element]')].map((e) => e.getBoundingClientRect().right);
    const r = { by: t.scrollLeft, past: Math.round(Math.max(...ends) - t.getBoundingClientRect().right), page: document.documentElement.scrollWidth - innerWidth };
    t.scrollLeft = was;
    return r;
  });
  check(side.by > 0 && side.past <= 0 && side.page <= 0, say + 'a long row is scrolled to its end, not cut ' + JSON.stringify(side));
  const before = await p.locator(ON).textContent();
  const next = p.locator(ON + ' ~ [role="treeitem"]').first();
  await next.tap();
  await p.waitForFunction(([s, t]) => document.querySelector(s)?.textContent !== t, [ON, before]);
  check((await p.locator(PANEL + ' [role="tree"]').count()) === 1, say + 'picking in the tree stays in the tree');

  await p.tap(PANEL + ' [role="tab"]:has-text("Console")');
  check(await p.locator(PANEL + ' input').first().isVisible(), say + 'the console is a tab');

  await p.tap(PANEL + ' [role="tab"]:has-text("Elements")');
  const markup = await p.$eval(PANEL + ' [role="tree"]', (t) => ({ ends: [...t.querySelectorAll('[data-element-end]')].map((e) => e.textContent), open: t.querySelectorAll('[aria-expanded="true"]').length, whole: [...t.querySelectorAll('[role="treeitem"]:not([aria-expanded="true"]) [data-element]')].every((e) => /<\/[\w-]+>$| \/>$|^<(img|input|br|hr)\b[^>]*>$/.test(e.textContent)) }));
  check(markup.ends.at(-1) === '</body>' && markup.ends.length === markup.open && markup.whole, say + 'every element has its closing tag ' + JSON.stringify(markup));

  // the panel is dragged higher, and the page keeps to what's left
  const grip = await box(p, '[aria-label="Resize the result and Inspect"]');
  await p.mouse.move(195, grip.y + grip.height / 2);
  await p.mouse.down();
  await p.mouse.move(195, grip.y - 100, { steps: 6 });
  await p.mouse.up();
  await resultStill(p);
  const [f2, a2] = [await box(p, CANVAS), await box(p, PANEL)];
  check(a2.height > aside.height + 60 && Math.abs(f2.y + f2.height + grip.height - a2.y) <= 2, say + 'its height is dragged, the page fills the rest (' + Math.round(aside.height) + ' to ' + Math.round(a2.height) + ')');

  await p.tap(PANEL + ' button:text-is("Done")');
  await resultStill(p);
  check((await pageSize(p)).h === 844 && (await p.locator('[data-gesture-bar]').count()) === 1, say + 'Done brings the device back');
  await p.context().close();
}

async function desktop() {
  const p = await open(1400, 800, false);
  const drag = async (edge, dx, dy) => {
    const r = await box(p, '[aria-label="Resize the window from ' + edge + '"]');
    const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + dx, y + dy, { steps: 6 });
    const mid = { page: await pageSize(p), edge: await box(p, '[data-device-box]'), field: await p.inputValue('[aria-label="Window width"]') };
    await p.mouse.up();
    await resultStill(p);
    return mid;
  };
  const was = await box(p, '[data-device-box]');
  const mid = await drag('the right', -100, 0);
  check(Math.abs(was.x + was.width - 100 - (mid.edge.x + mid.edge.width)) <= 2 && mid.field === String(mid.page.w), 'Desktop: the edge follows the pointer, and the size says so (' + mid.field + ')');
  const now = await pageSize(p);
  const [dev, pane] = [await box(p, '[data-device-box]'), await box(p, 'section[aria-label="Result"]')];
  check(now.w === mid.page.w && now.w < 1280 && now.h === 800 && (await p.frameLocator(CANVAS).locator('body').evaluate(() => innerWidth)) === now.w, 'Desktop: let go, the page keeps that width (' + now.w + '×' + now.h + ')');
  check(dev.x >= pane.x && dev.x + dev.width <= pane.x + pane.width && dev.y + dev.height <= pane.y + pane.height, 'Desktop: and the window fits the panel');
  await drag('the bottom', 0, -60);
  check((await pageSize(p)).h < 800, 'Desktop: its bottom edge makes it less tall');
  await drag('the left', -500, 0);
  const wide = await pageSize(p);
  const big = await box(p, '[data-device-box]');
  check(wide.w > now.w && big.width <= pane.width, 'Desktop: dragged past the panel, the page gets wider and is drawn smaller (' + wide.w + ')');

  await p.fill('[aria-label="Window width"]', '500');
  await p.keyboard.press('Enter');
  await resultStill(p);
  check((await pageSize(p)).w === 500, 'Desktop: a typed width is taken');
  await p.reload();
  await p.frameLocator(CANVAS).locator('h1').first().waitFor();
  check((await pageSize(p)).w === 500, 'Desktop: and remembered');
  await p.click('[aria-label="Back to its first size"]');
  await resultStill(p);
  const first = await pageSize(p);
  check(first.w === 1280 && first.h === 800, 'Desktop: one button gives its first size back');

  // the tree beside the code: pointing lights up, arrow keys move, the page's changes show up
  await p.click(INSPECT);
  await p.locator(ROW).nth(3).waitFor();
  const h1 = await p.frameLocator(CANVAS).locator('h1').boundingBox();
  await resultStill(p);
  const [list, bar] = [await box(p, PANEL + ' [role="tree"]'), await box(p, '[aria-label="Resize the elements and the styles"]')];
  const hit = await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[role="tree"]'), [list.x + 40, list.y + list.height - 2]);
  check(bar.y >= list.y + list.height - 0.5 && hit, 'the bar that resizes the list is under its scrollbar, not over it');
  await p.locator(ROW).nth(4).hover();
  await p.waitForTimeout(150);
  check((await p.frameLocator(CANVAS).locator('kb-inspector .l').evaluate((e) => e.style.display)) === 'block' && h1, 'pointing at a row shows its element in the page');
  await p.locator(ROW).nth(4).click();
  await p.locator(ON).waitFor();
  const at = await p.locator(ON).textContent();
  await p.keyboard.press('ArrowDown');
  await p.waitForFunction(([s, t]) => document.querySelector(s)?.textContent !== t, [ON, at]);
  check(true, 'arrow keys go through the tree');
  await p.frameLocator(CANVAS).locator('main').evaluate((m) => m.insertAdjacentHTML('afterbegin', '<p id="just-added">hi</p>'));
  await p.locator(ROW, { hasText: 'just-added' }).waitFor({ timeout: 4000 });
  check(true, 'what the script adds shows up in the tree');
  await p.context().close();
}

async function explorer() {
  const p = await open(1350, 420, false);
  const r = await p.evaluate(() => {
    const tree = document.querySelector('[role="tree"][aria-label="Project files"]');
    const out = document.querySelector('ul[aria-label="Kbach output"]').parentElement;
    tree.scrollTop = 1e6;
    const last = [...tree.querySelectorAll('button')].pop().getBoundingClientRect();
    const o = out.getBoundingClientRect();
    return { scrolled: tree.scrollTop, over: Math.round(last.bottom - o.top), solid: getComputedStyle(out).backgroundColor, top: document.elementFromPoint(o.x + 60, o.y + 11)?.closest('button')?.textContent };
  });
  check(r.scrolled > 0 && r.over <= 0 && !/, 0\)$|transparent/.test(r.solid) && r.top === 'Kbach output', 'a short window: the files scroll to the last one, above Kbach output ' + JSON.stringify(r));
  await p.evaluate(() => (document.querySelector('[role="tree"][aria-label="Project files"]').scrollTop = 0));
  const t = await box(p, '[role="tree"][aria-label="Project files"]');
  await p.mouse.move(t.x + 60, t.y + 30);
  await p.mouse.wheel(0, 120);
  await p.waitForTimeout(300);
  check((await p.$eval('[role="tree"][aria-label="Project files"]', (e) => e.scrollTop)) > 0, 'the wheel scrolls the files');
  const e = await box(p, 'section[aria-label="Code"] .cm-scroller');
  await p.mouse.move(e.x + 150, e.y + 40);
  await p.mouse.wheel(0, 300);
  await p.waitForTimeout(300);
  check((await p.$eval('section[aria-label="Code"] .cm-scroller', (x) => x.scrollTop)) > 0, 'and the code');
  await p.context().close();
}

await Promise.all([phone(), phone('React Native'), desktop(), explorer()].map((t) => t.catch((e) => check(false, String(e).slice(0, 400)))));
await b.close();
finish();
