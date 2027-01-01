// A phone in the playground behaves and looks like one, in real Chromium and Firefox:
//
// - a drag pans what a finger could: not a page locked behind a menu, not a touch-action: none
//   area, never sideways on the way down; a box at its end hands over to the page; a drag that
//   leaves the screen keeps going the same way
// - a mouse drags Atelier's journal on Desktop too
// - Android's 3-button bar takes its clicks: none reach the app under it
// - a closed iPhone Duo's camera is at the same spot on the phone, upright and turned
// - the bars around a web page take its color: gradients, see-through layers, any color format, as
//   it scrolls and on each side of a turned phone
// - a web page with viewport-fit=cover (each design) runs under the bars, as the React Native one
//   does: its first words clear of the clock, and nothing scrolls through it
import { chromium, firefox } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { openFile } from './studio.js';

const BASE = process.env.BASE || 'http://localhost:5176';
const canvasEl = 'iframe[title="Playground canvas"]';
const size = (p, name) => p.click(`[aria-label="Size"] button:text-is("${name}")`);
const style = (p, name) => p.click('[aria-label="Device style"] button:nth-child(' + (name === 'iOS' ? 1 : 2) + ')');
const TURN = 'button[aria-label="Turn it on its side"]';

async function openPage(browser, hash) {
  const p = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  const errors = pageErrors(p);
  await p.goto(BASE + '/playground' + hash, { waitUntil: 'networkidle' });
  await p.waitForSelector('.cm-content', { state: 'attached' });
  const inCanvas = async (fn, arg) => (await (await p.locator(canvasEl).elementHandle()).contentFrame()).evaluate(fn, arg);
  const drag = async (x, y, dx, dy, { hold = 150 } = {}) => {
    await p.mouse.move(x, y);
    await p.mouse.down();
    for (let i = 1; i <= 10; i++) {
      await p.mouse.move(x + (dx * i) / 10, y + (dy * i) / 10);
      await p.waitForTimeout(16);
    }
    await p.waitForTimeout(hold); // (held still: no flick)
    await p.mouse.up();
    await p.waitForTimeout(300);
  };
  return { p, errors, inCanvas, drag };
}

const PAGE = `
<div id="grad" style="height:300px;background:linear-gradient(to bottom, #ff0000, #0000ff)"></div>
<div id="none" style="height:120px;background:#fff;touch-action:none"></div>
<div id="wide" style="height:80px;overflow:hidden;background:#eee"><div style="width:900px;height:20px"></div></div>
<div id="inner" style="height:150px;overflow-y:auto;background:#ddd"><div style="height:260px"></div></div>
<div id="ok" style="height:1200px;background:oklch(0.6 0.2 145)"><div style="height:794px"></div><div style="height:200px;margin:0 40px;background:#fff"></div></div>
<div id="split" style="height:1600px;display:flex"><div style="width:50%;background:#112233"></div><div style="width:50%;background:#ffeecc"></div></div>
<div id="shade" style="position:fixed;inset:0;background:rgb(0 0 0 / 0.5);display:none"></div>`;

async function web(type) {
  const name = type.name();
  const b = await type.launch();
  const { p, errors, inCanvas, drag } = await openPage(b, '');
  const ed = '.cm-editor:visible .cm-content';
  await openFile(p, 'script');
  // (Firefox on a busy computer can take out one character only: until it's empty)
  for (let i = 0; i < 5 && (i === 0 || (await p.innerText(ed)).trim()); i++) {
    await p.fill(ed, '');
    await p.waitForTimeout(150);
  }
  await openFile(p, 'index.html');
  await p.waitForTimeout(300);
  await p.fill(ed, '<!doctype html>\n<html>\n<head><title>Feel</title><style>body{margin:0 !important;padding:0 !important;background:#fff}</style></head>\n<body>' + PAGE + '\n</body>\n</html>');
  await p.waitForTimeout(2500);
  await size(p, 'Phone');
  await style(p, 'Android');
  await p.waitForTimeout(1200);

  const middle = async (id) => {
    await inCanvas((i) => document.getElementById(i).scrollIntoView({ block: 'center', behavior: 'instant' }), id);
    await p.waitForTimeout(150);
    const r = await p.frameLocator(canvasEl).locator('#' + id).boundingBox();
    return [r.x + r.width / 2, r.y + r.height / 2];
  };
  const at = () => inCanvas(() => ({ y: Math.round(scrollY), x: Math.round(scrollX), inner: Math.round(document.getElementById('inner').scrollTop) }));

  // the drag
  await inCanvas(() => scrollTo({ top: 1500, behavior: 'instant' }));
  const box = await p.locator(canvasEl).boundingBox();
  const from = await at();
  await drag(box.x + 100, box.y + 130, -30, -280); // up past the phone's top edge and the browser's
  const scaled = 280 * (390 / box.width);
  const past = await at();
  check(Math.abs(past.y - from.y - scaled) < 25 && past.x === 0, `${name}: a drag that leaves the screen follows the finger all the way, and never goes sideways ` + JSON.stringify({ moved: past.y - from.y, want: Math.round(scaled), x: past.x }));

  const none = await middle('none');
  const y0 = (await at()).y;
  await drag(...none, 0, -100);
  check((await at()).y === y0, `${name}: touch-action: none keeps its drag to itself (${(await at()).y - y0}px)`);

  const inner = await middle('inner');
  const a = await at();
  await drag(...inner, 0, -100);
  const c = await at();
  check(c.inner > 90 && c.y === a.y, `${name}: a drag on a scrolling box scrolls the box first ` + JSON.stringify([a, c]));
  await drag(...inner, 0, -80);
  check((await at()).y > c.y + 60, `${name}: at the box’s end the next drag scrolls the page ` + JSON.stringify(await at()));

  await inCanvas(() => (document.documentElement.style.overflow = 'hidden'));
  const l = await at();
  await drag(box.x + 100, box.y + 300, 0, -150);
  check((await at()).y === l.y, `${name}: a page locked behind a menu stays put (${(await at()).y - l.y}px)`);
  await inCanvas(() => (document.documentElement.style.overflow = ''));

  // the bars' colors
  const bars = () =>
    p.evaluate(() => {
      const box = document.querySelector('[data-device-box]');
      const bg = (s) => getComputedStyle(box.querySelector(s)).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number);
      return { top: bg('[data-screen]'), bottom: bg('[data-edge="bottom"]'), left: bg('[data-edge="left"]'), right: bg('[data-edge="right"]'), ink: getComputedStyle(box.querySelector('[data-status-bar]')).color };
    });
  const near = (got, want) => got.every((v, i) => Math.abs(v - want[i]) <= 6);
  const scroll = async (y) => {
    await inCanvas((to) => scrollTo({ top: to, behavior: 'instant' }), y);
    await p.waitForTimeout(330); // (sooner than the half-second look at the page would do it alone)
  };
  await scroll(0);
  check(near((await bars()).top, [254, 0, 1]), `${name}: over a gradient, the status bar takes the color it starts with ` + JSON.stringify(await bars()));
  await scroll(150);
  check(near((await bars()).top, [127, 0, 128]), `${name}: scrolled halfway down it, the color there ` + JSON.stringify((await bars()).top));
  await scroll(700);
  const green = await inCanvas(() => {
    const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    x.fillStyle = 'oklch(0.6 0.2 145)';
    x.fillRect(0, 0, 1, 1);
    return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
  });
  check(near((await bars()).bottom, green), `${name}: an oklch() color reaches the home bar, though a white card crosses the edge ` + JSON.stringify([(await bars()).bottom, green]));
  await scroll(0);
  await inCanvas(() => (document.getElementById('shade').style.display = 'block'));
  await p.waitForTimeout(600);
  const shaded = await bars();
  check(near(shaded.top, [127, 0, 1]) && shaded.ink === 'rgb(255, 255, 255)', `${name}: a menu’s see-through backdrop darkens the bars too ` + JSON.stringify(shaded));
  await inCanvas(() => (document.getElementById('shade').style.display = 'none'));
  await p.click('[aria-label="Android navigation"] button:has-text("3 buttons")');
  await p.click(TURN);
  await p.waitForTimeout(900);
  await scroll(2300);
  const sides = await bars();
  check(near(sides.left, [17, 34, 51]) && near(sides.right, [255, 238, 204]), `${name}: turned, each side takes the color beside it ` + JSON.stringify(sides));
  check(errors.length === 0, name + ': no page errors ' + JSON.stringify(errors));
  await b.close();
}

async function ledgerMenu(b, mode) {
  const { p, inCanvas, drag } = await openPage(b, `#example=ledger&mode=${mode}`);
  await size(p, 'Phone');
  await p.waitForTimeout(3000);
  await p.frameLocator(canvasEl).locator('button[aria-label="Menu"]').click();
  await p.waitForTimeout(700);
  const r = await p.locator(canvasEl).boundingBox();
  await drag(r.x + r.width * 0.9, r.y + r.height * 0.6, 0, -150);
  const open = await inCanvas(() => document.documentElement.style.overflow === 'hidden');
  check(open && (await inCanvas(() => scrollY)) === 0, `Ledger (${mode}): with the menu open, a drag leaves the page behind it alone (${await inCanvas(() => scrollY)}px)`);
  await p.context().close();
}

async function journal(b, mode) {
  const { p, inCanvas, drag } = await openPage(b, `#example=atelier&mode=${mode}`);
  await size(p, 'Desktop');
  await p.waitForTimeout(3000);
  const row = p.frameLocator(canvasEl).locator('#journal .snap-x');
  await row.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  const r = await row.boundingBox();
  await drag(r.x + r.width * 0.7, r.y + r.height / 2, -120, 0);
  await p.waitForTimeout(900);
  const got = await inCanvas(() => { const e = document.querySelector('#journal .snap-x'); return { left: e.scrollLeft, snap: e.style.scrollSnapType }; });
  check(got.left > 100 && got.snap === '', `Atelier (${mode}): on Desktop a mouse drags the journal to the next card ` + JSON.stringify(got));
  await p.context().close();
}

async function under(b, design, mode) {
  const { p, errors, inCanvas } = await openPage(b, `#example=${design}&mode=${mode}`);
  await size(p, 'Phone');
  await style(p, 'iOS');
  await p.waitForTimeout(3000);
  const name = `${design} (${mode})`;
  const fills = () =>
    p.evaluate(() => {
      const [s, f] = ['[data-screen]', 'iframe[title="Playground canvas"]'].map((q) => document.querySelector(q).getBoundingClientRect());
      return ['left', 'top', 'right', 'bottom'].every((k) => Math.abs(s[k] - f[k]) < 1.5);
    });
  // the page's words and buttons, kept clear of what covers the screen's top and sides
  const hidden = () =>
    inCanvas(() => {
      const safe = window.__kbSafeArea;
      return [...document.querySelectorAll('h1, h2, p, a, button, label')]
        .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('[inert]'))
        .map((e) => [e.getBoundingClientRect(), e])
        .filter(([r]) => r.width > 1 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight && (r.top < safe.top || r.left < safe.left - 1))
        .map(([, e]) => (e.textContent || e.ariaLabel || '').trim().slice(0, 20));
    });
  // (on the page at any scroll: what's behind the clock is one plain color, a sticky header's too, when it isn't see-through)
  const strip = () =>
    inCanvas(() =>
      [0.06, 0.3, 0.5, 0.7, 0.94].map((x) => {
        const e = document.elementFromPoint(innerWidth * x, window.__kbSafeArea.top / 2);
        if (!e || !e.textContent.trim() || ['DIV', 'BODY', 'HTML'].includes(e.tagName)) return 'plain';
        const { position, backgroundColor } = getComputedStyle(e);
        const solid = /^rgb\(/.test(backgroundColor);
        return e.tagName === 'HEADER' && position === 'sticky' && solid ? 'plain' : e.tagName + ' ' + backgroundColor;
      }),
    );
  check((await fills()) && (await hidden()).length === 0, `${name}: the page fills the screen, under the bars, and its words are clear of them ` + JSON.stringify(await hidden()));
  await inCanvas(() => scrollTo({ top: 430, behavior: 'instant' }));
  await p.waitForTimeout(300);
  check((await strip()).every((s) => s === 'plain'), `${name}: scrolled, nothing shows through the clock ` + JSON.stringify(await strip()));
  if (design === 'atelier') {
    await inCanvas(() => document.getElementById('approach').scrollIntoView({ behavior: 'instant' }));
    await p.waitForTimeout(500);
    const ink = await p.evaluate(() => getComputedStyle(document.querySelector('[data-status-bar]')).color);
    check(ink === 'rgb(0, 0, 0)', `${name}: over its dark part the light header stays behind the clock, which stays dark (${ink})`);
  }
  await inCanvas(() => scrollTo({ top: 0, behavior: 'instant' }));
  await p.click(TURN);
  await p.waitForTimeout(900);
  check((await fills()) && (await hidden()).length === 0, `${name}: the same turned, beside the camera ` + JSON.stringify(await hidden()));
  if (design === 'ledger') {
    await p.click('button[aria-label="Turn it upright"]');
    await p.waitForTimeout(700);
    await p.frameLocator(canvasEl).locator('button[aria-label="Menu"]').click();
    await p.waitForTimeout(1000);
    const inks = await p.evaluate(() => ['[data-clock]', '[data-status-bar]'].map((s) => getComputedStyle(document.querySelector(s)).color));
    check(inks[0] === 'rgb(0, 0, 0)' && inks[1] === 'rgb(255, 255, 255)', `${name}: with its drawer open, the clock is dark on it and the icons light on the darkened page ` + JSON.stringify(inks));
  }
  check(errors.length === 0, `${name}: no page errors ` + JSON.stringify(errors));
  await p.context().close();
}

async function buttonsAndCamera(b) {
  const { p, inCanvas, drag } = await openPage(b, '#example=atelier&mode=native');
  await size(p, 'Phone');
  await style(p, 'Android');
  await p.click('[aria-label="Android navigation"] button:has-text("3 buttons")');
  await p.waitForTimeout(3000);
  // a sideways row in an app: the drag moves it, and it stays where a card snaps, not back at the start
  const row = await inCanvas(() => {
    const e = [...document.querySelectorAll('#root *')].filter((x) => /auto|scroll/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 200).at(-1);
    e.id = 'row';
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
    return getComputedStyle(e).scrollSnapType;
  });
  await p.waitForTimeout(300);
  const r0 = await p.frameLocator(canvasEl).locator('#row').boundingBox();
  await drag(r0.x + r0.width * 0.9, r0.y + r0.height / 2, -230, 0);
  await p.waitForTimeout(1000);
  const left = await inCanvas(() => document.getElementById('row').scrollLeft);
  check(left > 200, `React Native: a dragged row stays on the card it was dragged to (${left}px, snap: ${row})`);
  await inCanvas(() => { window.got = 0; for (const t of ['pointerdown', 'mousedown', 'click']) addEventListener(t, () => window.got++, true); });
  for (const turned of [false, true]) {
    if (turned) { await p.click(TURN); await p.waitForTimeout(900); }
    const r = await p.locator('[data-button-bar]').boundingBox();
    for (const f of [0.1, 0.5, 0.8]) await p.mouse.click(r.x + r.width * (turned ? 0.5 : f), r.y + r.height * (turned ? f : 0.5));
    await p.waitForTimeout(200);
    check((await inCanvas(() => window.got)) === 0, `3 buttons, ${turned ? 'turned' : 'upright'}: a click on the bar never reaches the app under it`);
  }
  await p.click('button[aria-label="Turn it upright"]');
  await p.context().close();

  const duo = await openPage(b, '#example=ledger&mode=html');
  await size(duo.p, 'Phone');
  await style(duo.p, 'iOS');
  await duo.p.selectOption('select[aria-label="Which phone"]', 'iphone-duo');
  await duo.p.waitForTimeout(1200);
  // how far the camera is from the phone's own top and right edges, in points
  const camera = (turned) =>
    duo.p.evaluate((t) => {
      const s = document.querySelector('[data-screen]');
      const box = s.getBoundingClientRect();
      const k = box.width / s.offsetWidth;
      const c = s.querySelector('[data-camera]').getBoundingClientRect();
      const words = [...s.querySelectorAll('[data-status-bar] > *')].map((e) => e.getBoundingClientRect());
      const n = (v) => Math.round(v / k);
      return {
        place: t ? [n(c.left - box.left), n(c.top - box.top), n(c.width), n(c.height)] : [n(c.top - box.top), n(box.right - c.right), n(c.height), n(c.width)],
        clear: words.every((w) => w.right <= c.left || w.left >= c.right || w.bottom <= c.top || w.top >= c.bottom),
      };
    }, turned);
  const up = await camera(false);
  await duo.p.locator('[data-device-box]').screenshot({ path: 'shots/duo-upright.png' });
  await duo.p.click(TURN);
  await duo.p.waitForTimeout(900);
  const side = await camera(true);
  await duo.p.locator('[data-device-box]').screenshot({ path: 'shots/duo-turned.png' });
  check(JSON.stringify(up.place) === JSON.stringify(side.place) && up.clear && side.clear, 'iPhone Duo: the camera is at the same spot on the phone upright and turned, clear of the clock ' + JSON.stringify({ up, side }));
  await duo.p.context().close();
}

const b = await chromium.launch();
await Promise.all([web(chromium), web(firefox), buttonsAndCamera(b)]);
await Promise.all(['html', 'react'].flatMap((m) => [ledgerMenu(b, m), journal(b, m)]));
for (const d of ['atelier', 'ledger', 'tempo']) await Promise.all(['html', 'react'].map((m) => under(b, d, m)));
await b.close();
finish();
