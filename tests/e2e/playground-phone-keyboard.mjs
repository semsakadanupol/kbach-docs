// A phone's keyboard covers the page instead of shrinking it. With the keyboard up the playground
// keeps to what's still visible: the key row right above it, all of the first keys on screen,
// typing at the cursor. Playwright has no on-screen keyboard, so the page gets a visualViewport
// this test can change.
import { chromium } from 'playwright';
import { check, finish } from './check.js';

const URL = (process.env.BASE ?? 'http://localhost:5176') + '/playground';
const KEYS = ['<', '>', '/', '[', ']', '|', ':'];
const b = await chromium.launch();

async function phone(width, height) {
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  await p.addInitScript(([width, height]) => {
    if (window !== top) return;
    const seen = Object.assign(new EventTarget(), { width, height, offsetTop: 0, offsetLeft: 0, scale: 1 });
    Object.defineProperty(window, 'visualViewport', { value: seen });
    window.__seen = (now) => {
      Object.assign(seen, now);
      seen.dispatchEvent(new Event('resize'));
    };
  }, [width, height]);
  await p.goto(URL, { waitUntil: 'networkidle' });
  await p.getByText('Loading the playground…').waitFor({ state: 'detached' });
  await p.getByRole('navigation', { name: 'Playground view' }).getByRole('button', { name: /Code/ }).tap();
  await p.waitForSelector('.cm-content:visible');
  const look = () =>
    p.evaluate(() => {
      const box = (el) => {
        const r = el?.getBoundingClientRect();
        return r && r.width > 0 ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null;
      };
      const bar = document.querySelector('[role="toolbar"][aria-label="Keys"]');
      const editor = [...document.querySelectorAll('.cm-editor')].find((e) => e.offsetParent);
      return {
        keys: [...bar.querySelectorAll('button')].map((k) => ({ name: k.textContent.trim(), ...box(k) })),
        nav: !!box(document.querySelector('nav[aria-label="Playground view"]')),
        cursor: box(editor.querySelector('.cm-cursor-primary')) ?? box(editor.querySelector('.cm-activeLine')),
        scroller: box(editor.querySelector('.cm-scroller')),
        focused: editor.contains(document.activeElement),
      };
    });
  /** What's on screen once `ok` (or after three seconds, for the check to say what's wrong). */
  const until = async (ok) => {
    const end = Date.now() + 3000;
    for (;;) {
      const now = await look();
      if (ok(now) || Date.now() > end) return now;
      await p.waitForTimeout(50);
    }
  };
  return { ctx, p, errors, look, until, keyboard: (now) => p.evaluate((n) => window.__seen(n), now) };
}

for (const [width, height] of [[360, 740], [390, 844], [412, 915]]) {
  const { ctx, p, errors, look, until, keyboard } = await phone(width, height);
  const before = await look();
  check(before.nav && before.keys.length === 18, width + 'px: no keyboard: the keys, with Result / Code / Inspect under them');

  // the cursor on the lowest line on screen: right where the keyboard will come up
  await p.touchscreen.tap(width / 2, before.scroller.bottom - 30);
  const visible = Math.round(height * 0.55);
  await keyboard({ height: visible });
  const up = await until((s) => !s.nav && s.keys[0].bottom <= visible && s.cursor?.bottom <= s.scroller.bottom + 1);
  const last = up.keys[0].bottom;
  check(last <= visible && last > visible - 24, width + 'px: keyboard up: the keys are right above it (' + Math.round(last) + ' of ' + visible + ')');
  const off = up.keys.slice(0, 2 + KEYS.length).filter((k) => k.left < 0 || k.right > width);
  check(KEYS.every((k, i) => up.keys[i + 2].name === k) && off.length === 0, width + 'px: Tab, Undo and ' + KEYS.join(' ') + ' all on screen' + (off.length ? ', not ' + off.map((k) => k.name).join(' ') : ''));
  // swiped, slantwise too, and dragged by a mouse, from its very edge; neither types a key
  const strip = p.locator('[role="toolbar"][aria-label="Keys"]');
  const at = () => strip.evaluate((e) => e.scrollLeft);
  const code = () => p.$eval('.cm-editor:has(.cm-content:focus) .cm-content', (e) => e.textContent);
  const r = await strip.boundingBox();
  const was = await code();
  const cdp = await ctx.newCDPSession(p);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', width - 40, r.y + 3);
  for (let i = 1; i <= 8; i++) await touch('touchMove', width - 40 - i * 20, r.y + 3 + i * 5);
  // (the finger rests first: after a made-up flick, Chromium drops the next tap, on any page)
  await p.waitForTimeout(300);
  await touch('touchEnd');
  await p.waitForTimeout(500);
  const swiped = await at();
  await strip.evaluate((e) => (e.scrollLeft = 0));
  await p.mouse.move(width - 60, r.y + r.height / 2);
  await p.mouse.down();
  await p.mouse.move(width - 220, r.y + r.height / 2, { steps: 8 });
  const dragged = await at();
  await p.mouse.up();
  await p.waitForTimeout(500);
  check(r.width === width && swiped > 80 && Math.abs(dragged - 160) <= 2 && (await code()) === was && (await look()).focused, width + 'px: the keys are swiped, and dragged by a mouse, from anywhere in the bar, typing nothing ' + JSON.stringify({ swiped, dragged }));
  await strip.evaluate((e) => (e.scrollLeft = 0));
  check(!up.nav, width + 'px: Result / Code / Inspect make room for the code');
  check(up.focused && up.cursor.top >= up.scroller.top - 1 && up.cursor.bottom <= up.scroller.bottom + 1 && up.scroller.bottom <= visible, width + 'px: the cursor is still in view ' + JSON.stringify([up.cursor.top, up.cursor.bottom, up.scroller.bottom].map(Math.round)));
  if (width === 390) await p.screenshot({ path: 'shots/phone-keyboard.png', clip: { x: 0, y: 0, width, height: visible } });

  // each key types itself, the keyboard (the editor's focus) staying
  const line = p.locator('.cm-editor:visible .cm-line', { hasText: /^\s*<nav$/ });
  // (a short line of the page's own: the ones around <head> and <body> can't be typed in)
  for (let y = 0; y < 3000 && !(await line.count()); y += 150) {
    await p.locator('.cm-scroller:visible').evaluate((el, top) => el.scrollTo(0, top), y);
    await p.waitForTimeout(100);
  }
  await line.first().tap();
  await p.keyboard.press('End');
  const typedIn = p.locator('.cm-editor:visible .cm-activeLine').first();
  const text = await typedIn.textContent();
  for (const k of KEYS) await p.getByRole('button', { name: 'Type ' + k, exact: true }).tap();
  const typed = (await typedIn.textContent()).slice(text.length);
  check(typed === KEYS.join('') && (await look()).focused, width + 'px: tapped in turn they type ' + typed + ', the editor keeping focus');

  // an iPhone zooms in on the text and moves the page up: still the part that's seen
  await keyboard({ height: visible / 1.25, width: width / 1.25, scale: 1.25, offsetTop: 60, offsetLeft: 20 });
  const ios = await until((s) => s.keys[0].bottom <= 60 + visible / 1.25);
  check(ios.keys[0].top > 60 && ios.keys[0].bottom <= 60 + visible / 1.25 && ios.keys[0].left >= 20, width + 'px: zoomed and moved, as on an iPhone: the keys are in the seen part');

  await keyboard({ height, width, scale: 1, offsetTop: 0, offsetLeft: 0 });
  const down = await until((s) => s.nav);
  check(down.nav && Math.abs(down.scroller.bottom - before.scroller.bottom) < 2, width + 'px: keyboard down: as it was');
  // the browser's address bar coming and going isn't a keyboard
  await keyboard({ height: height - 60 });
  await p.waitForTimeout(200);
  check((await look()).nav, width + 'px: the address bar sliding in changes nothing');
  check(errors.length === 0, width + 'px: no errors ' + errors.join(' | '));
  await ctx.close();
}
await b.close();
finish();
