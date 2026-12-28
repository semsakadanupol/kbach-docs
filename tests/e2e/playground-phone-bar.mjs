// The playground on phones, tablets and up: below 1024px, and on any touch screen, it shows the result, the code or the Inspect panel,
// switched by the bar at the bottom, with a row of the keys a phone keyboard hides; nothing scrolls
// sideways, every header button fits, and the menu fits on screen.
import { chromium } from 'playwright';
import { check, finish } from './check.js';

const b = await chromium.launch();
const header = () => document.querySelector('header');
for (const [w, h] of [[320, 700], [352, 740], [360, 740], [390, 844], [700, 1000], [820, 1180], [1180, 820], [1440, 900]]) {
  const phone = w < 1440; // (phones, then tablets: upright, and on its side)
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone });
  const p = await ctx.newPage();
  await p.goto('http://localhost:5176/playground', { waitUntil: 'networkidle' });
  // (the preview is up; a phone has no editor until Code is opened)
  await p.getByText('Loading the playground…').waitFor({ state: 'detached' });
  if (!phone) await p.waitForSelector('.cm-content', { state: 'attached' });
  await p.waitForTimeout(800);
  const shown = (label) => p.isVisible('section[aria-label="' + label + '"]');
  const nav = await p.$('nav[aria-label="Playground view"]');
  if (phone) {
    check(!!nav && (await shown('Result')) && !(await shown('Code')), w + 'px: opens on the result alone, with the Result / Code / Inspect bar');
    await p.click('nav[aria-label="Playground view"] button:has-text("Code")');
    await p.waitForSelector('.cm-content:visible');
    await p.waitForTimeout(300);
    check((await shown('Code')) && !(await shown('Result')), w + 'px: Code shows the editor alone');
  } else {
    check(!nav && (await shown('Code')) && (await shown('Result')), w + 'px: the code and the preview side by side or stacked, no phone bar');
  }
  for (const tab of ['html', 'script']) {
    await p.click('[role="tablist"][aria-label="Files"] [role="tab"] >> nth=' + (tab === 'html' ? 0 : 1));
    await p.waitForTimeout(200);
    const r = await p.evaluate((h) => {
      const header = new Function('return (' + h + ')()')();
      const vw = document.documentElement.clientWidth;
      const right = (x) => Math.round(x.getBoundingClientRect().right);
      const buttons = [...header.querySelectorAll('button')].filter((x) => x.offsetParent && !x.closest('[role=menu]'));
      const boxes = buttons.map((x) => x.getBoundingClientRect());
      const overlap = boxes.some((a, i) => boxes.some((c, j) => j > i && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5 && a.left < c.right - 0.5 && c.left < a.right - 0.5 && !(a.left >= c.left && a.right <= c.right) && !(c.left >= a.left && c.right <= a.right)));
      const name = header.querySelector('button[aria-haspopup="dialog"] .truncate.font-semibold');
      return { vw, scrollW: document.documentElement.scrollWidth, maxButton: Math.max(...buttons.map(right)), overlap, nameShown: name.clientWidth >= 40 };
    }, header.toString());
    check(r.scrollW <= r.vw && r.maxButton <= r.vw && !r.overlap && r.nameShown, w + 'px, ' + tab + ' tab: no sideways scroll, every header button on screen and apart, the example name readable (' + JSON.stringify(r) + ')');
  }
  if (phone) {
    // the key row types into the editor, and keeps the keyboard's focus there
    await p.click('[role="tablist"][aria-label="Files"] [role="tab"] >> nth=0');
    // (at the end of the doctype's next line that can be typed after: <body …>, as the head is folded.
    // On the narrowest phone the line wraps: End goes to the end of a row, so it's pressed again)
    const line = '.cm-editor:visible .cm-line:has-text("<body")';
    await p.click(line);
    for (let i = 0; i < 6; i++) await p.keyboard.press('End');
    const before = await p.$eval(line, (l) => l.textContent);
    await p.click('[role="toolbar"][aria-label="Keys"] button[aria-label="Type <"]');
    await p.click('[role="toolbar"][aria-label="Keys"] button[aria-label="Type /"]');
    const after = await p.$eval(line, (l) => l.textContent);
    const focused = await p.evaluate(() => !!document.activeElement?.closest('.cm-editor'));
    check(after === before + '</' && focused, w + 'px: the key row types < and / at the cursor, and the editor keeps focus (' + JSON.stringify(after) + ')');
    const keys = await p.$eval('[role="toolbar"][aria-label="Keys"]', (t) => ({ right: Math.round(t.getBoundingClientRect().right), vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth }));
    check(keys.right <= keys.vw && keys.sw <= keys.vw, w + 'px: the key row scrolls inside itself, not the page');
    await p.click('nav[aria-label="Playground view"] button:has-text("Result")');
    await p.waitForTimeout(300);
    check((await shown('Result')) && !(await p.isVisible('[role="toolbar"][aria-label="Keys"]')), w + 'px: Result brings the page back and hides the keys');
  }
  await p.click('button:text-is("Menu")');
  await p.waitForTimeout(400);
  const menu = await p.$eval('[role="dialog"][aria-label="Menu"]', (m) => {
    const r = m.getBoundingClientRect();
    const items = [...m.querySelectorAll('[role="option"]')].map((e) => ({ id: e.id, h: Math.round(e.getBoundingClientRect().height) }));
    return { left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), vw: document.documentElement.clientWidth, vh: innerHeight, items };
  });
  const lowest = Math.min(...menu.items.map((i) => i.h));
  check(menu.left >= 0 && menu.right <= menu.vw && menu.bottom <= menu.vh && (!phone || lowest >= 44), w + 'px: the open menu fits on screen, each entry a finger’s size on a phone (' + JSON.stringify({ ...menu, items: undefined, lowest }) + ')');
  // the kind of page: beside the sizes on a phone or a tablet, in the header on a computer
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  const kinds = await p.evaluate(() => {
    const share = [...document.querySelectorAll('header button')].find((x) => x.textContent.trim() === 'Share').getBoundingClientRect();
    const r = [...document.querySelectorAll('[role="group"][aria-label="Kind of page"] button')].filter((x) => x.offsetParent).map((x) => ({ r: x.getBoundingClientRect(), cut: x.scrollWidth > x.clientWidth }));
    return { n: r.length, under: r.every((k) => k.r.top >= share.bottom), sizes: (([k, s]) => Math.abs(k.top - s.top) < 1 && k.right <= s.left)(['Kind of page', 'Size'].map((l) => document.querySelector('[role="group"][aria-label="' + l + '"]').getBoundingClientRect())), h: Math.min(...r.map((k) => k.r.height)), right: Math.max(...r.map((k) => k.r.right)), cut: r.some((k) => k.cut) };
  });
  const bar = await p.evaluate(() => {
    const all = [...document.querySelector('section[aria-label="Result"]').firstElementChild.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect());
    // (not the device's own buttons, under it)
    const top = Math.min(...all.map((r) => r.top));
    const boxes = all.filter((r) => r.top < top + 48);
    return { rows: new Set(boxes.map((r) => Math.round(r.top + r.height / 2))).size, right: Math.round(Math.max(...boxes.map((r) => r.right))) };
  });
  check(kinds.n === 3 && kinds.under === phone && kinds.sizes === phone && kinds.right <= w && !kinds.cut && (!phone || kinds.h >= 40) && menu.items.some((i) => i.id === 'menu-mode-react') && bar.rows === 1 && bar.right <= w, w + 'px: the kind of page ' + (kinds.under ? 'beside the sizes' : 'in the header') + ', the result’s bar on one row ' + JSON.stringify({ kinds, bar }));
  await p.screenshot({ path: 'shots/phone-bar-' + w + '.png' });
  if (phone) {
    // Inspect: the panel under the result, what's tapped shows its look
    await p.click('nav[aria-label="Playground view"] button:has-text("Inspect")');
    await p.waitForSelector('aside[aria-label="Inspect"]');
    await p.waitForTimeout(400);
    const edit = await p.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      const [a, f, n] = [box('aside[aria-label="Inspect"]'), box('iframe[title="Playground canvas"]'), box('nav[aria-label="Playground view"]')];
      return { under: a.top >= f.top + 100, over: Math.round(a.bottom - n.top), wide: Math.round(a.width) };
    });
    check(w < 900 ? edit.under && edit.over <= 0 && edit.wide >= w - 1 : !edit.under && Math.abs(edit.wide - 320) <= 1, w + 'px: Inspect opens ' + (w < 900 ? 'under the result, above the bar ' : 'beside the result ') + JSON.stringify(edit));
  }
  
  await ctx.close();
}
await b.close();
finish();
