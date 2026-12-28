// Atelier Nord on a small screen, in each kind, and a React Native app's devices.
//
// - the page's parts are in a menu, which opens, goes to a part and closes, and from md: up in the
//   header; nothing is wider than the screen, down to 320
// - the filters are one row, swiped sideways where it doesn't fit; a drag never selects text
// - React Native: no Desktop; the status bar and the room beside the camera take the color of what's
//   under them, upright and turned, and the clock stays readable
import { mkdirSync } from 'fs';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';

mkdirSync('shots', { recursive: true });
const b = await chromium.launch();

async function open(mode, viewport, options = {}) {
  const p = await (await b.newContext({ viewport, reducedMotion: 'reduce', ...options })).newPage();
  const errors = pageErrors(p);
  await p.goto('http://localhost:5176/playground#example=atelier&mode=' + mode, { waitUntil: 'networkidle' });
  const canvas = p.frameLocator('iframe[title="Playground canvas"]');
  await canvas.getByText('Start a project').first().waitFor({ state: 'attached', timeout: 40000 });
  await p.waitForTimeout(800);
  return { p, errors, canvas, inCanvas: (fn, arg) => canvas.locator('body').evaluate(fn, arg) };
}
/** How far the page, or a React Native app's screen, is scrolled. */
const scrolled = () => Math.max(scrollY, ...[...document.querySelectorAll('#root *')].map((e) => e.scrollTop));

async function small(mode) {
  const { p, errors, canvas, inCanvas } = await open(mode, { width: 320, height: 700 }, { isMobile: true, hasTouch: true });
  await p.waitForTimeout(500);
  const menu = canvas.getByRole('button', { name: 'Menu' });
  const link = (name) => canvas.getByText(name, { exact: true }).locator('visible=true');
  check((await menu.isVisible()) && (await menu.getAttribute('aria-expanded')) === 'false', mode + ', 320 wide: there’s a menu button');
  // its icon: three lines, which turn into a cross and back (Kbach's menu and close, morphing)
  const icon = () =>
    menu.evaluate((b) => {
      const svg = b.querySelector('svg');
      const r = svg?.getBoundingClientRect();
      const m = b.getBoundingClientRect();
      return svg && { drawn: svg.innerHTML, wide: Math.round(r.width), middle: Math.abs(r.x + r.width / 2 - m.x - m.width / 2) < 1 && Math.abs(r.y + r.height / 2 - m.y - m.height / 2) < 1, seen: getComputedStyle(svg).color !== 'rgba(0, 0, 0, 0)' };
    });
  const shut = await icon();
  check(shut && shut.wide === 24 && shut.middle && shut.seen, mode + ': with Kbach’s menu icon in its middle ' + JSON.stringify(shut && { ...shut, drawn: shut.drawn.length }));
  await menu.screenshot({ path: 'shots/atelier-burger-' + mode + '.png' });
  // (in the page's own pixels: the phone is drawn scaled down)
  const target = await menu.evaluate((e) => { const r = e.getBoundingClientRect(); return { width: r.width, height: r.height, right: r.right, page: innerWidth }; });
  check(target.width >= 44 && target.height >= 44 && target.right <= target.page, mode + ': it’s big enough to tap, on the screen ' + JSON.stringify(target));
  await menu.tap();
  await p.waitForTimeout(500);
  const seen = await Promise.all(['Work', 'Approach', 'Journal'].map(async (n) => (await link(n).last().boundingBox())?.height > 20));
  check((await menu.getAttribute('aria-expanded')) === 'true' && seen.every(Boolean), mode + ': it opens on the page’s parts ' + JSON.stringify(seen));
  await p.screenshot({ path: 'shots/atelier-menu-' + mode + '.png' });
  check((await icon()).drawn !== shut.drawn, mode + ': and its icon is a cross');
  await link('Journal').last().tap();
  await p.waitForTimeout(1500);
  const title = await canvas.getByText(/From the\s+journal/).first().boundingBox();
  check((await menu.getAttribute('aria-expanded')) === 'false' && (await inCanvas(scrolled)) > 1000 && title.y > 0 && title.y < 500, mode + ': a part picked closes it and goes there ' + JSON.stringify(title));

  // the filters
  const chips = await inCanvas(() => {
    const chip = [...document.querySelectorAll('[aria-pressed]')].filter((e) => /^(all|houses|culture|workplace)$/i.test(e.textContent.trim()));
    let row = chip[0].parentElement;
    while (!/auto|scroll/.test(getComputedStyle(row).overflowX)) row = row.parentElement;
    row.scrollIntoView({ block: 'center', behavior: 'instant' });
    const tops = new Set(chip.map((e) => Math.round(e.getBoundingClientRect().top)));
    row.scrollLeft = 1000;
    const end = chip.at(-1).getBoundingClientRect();
    const got = { rows: tops.size, swipes: row.scrollLeft > 0 || row.scrollWidth <= row.clientWidth, reached: end.right <= innerWidth, page: document.documentElement.scrollWidth <= innerWidth };
    row.scrollLeft = 0;
    return got;
  });
  check(chips.rows === 1 && chips.swipes && chips.reached && chips.page, mode + ': the filters are one row, swiped to its last one if it doesn’t fit; the page isn’t wider ' + JSON.stringify(chips));
  check(errors.length === 0, mode + ': no page errors ' + JSON.stringify(errors));
  await p.context().close();
}

async function wide(mode) {
  const { p, canvas, inCanvas } = await open(mode, { width: 1500, height: 950 });
  await p.click('[aria-label="Size"] button:text-is("Tablet")');
  await p.waitForTimeout(700);
  const nav = await canvas.getByText('Approach', { exact: true }).locator('visible=true').first().boundingBox();
  check(nav && !(await canvas.getByRole('button', { name: 'Menu' }).isVisible()), mode + ', on a tablet: the parts are in the header, with no menu button');
  // a drag over text scrolls, and selects nothing at any moment
  await p.click('[aria-label="Size"] button:text-is("Phone")');
  await p.waitForTimeout(700);
  const word = canvas.getByText('Selected work').first();
  await word.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await inCanvas(() => {
    window.picked = '';
    document.addEventListener('selectionchange', () => (window.picked ||= String(getSelection())));
  });
  const from = await inCanvas(scrolled);
  const r = await word.boundingBox();
  await p.mouse.move(r.x + 30, r.y + 6);
  await p.mouse.down();
  for (let i = 1; i <= 30; i++) await p.mouse.move(r.x + 30 + i, r.y + 6 - i * 5);
  await p.mouse.up();
  const to = await inCanvas(scrolled);
  check(to - from > 100 && (await inCanvas(() => window.picked)) === '', mode + ': a drag on “Selected work” scrolls and selects no text (' + Math.round(to - from) + 'px)');
  await p.context().close();
}

async function bars() {
  const { p, canvas, inCanvas } = await open('native', { width: 1500, height: 950 });
  const sizes = await p.$$eval('[aria-label="Size"] button', (els) => els.map((e) => e.textContent));
  check(sizes.join() === 'Tablet,Phone', 'React Native: the sizes are Tablet and Phone, no Desktop ' + sizes);
  const look = async () => {
    await p.waitForTimeout(900);
    const ink = await p.$eval('[data-status-bar]', (e) => getComputedStyle(e).color);
    const under = await inCanvas(() => {
      const color = (x, y) => {
        for (let e = document.elementFromPoint(x, y); e; e = e.parentElement) {
          const c = getComputedStyle(e).backgroundColor;
          if (c !== 'rgba(0, 0, 0, 0)') return c;
        }
      };
      return { top: color(innerWidth / 2, 3), left: color(3, innerHeight / 2), right: color(innerWidth - 3, innerHeight / 2) };
    });
    return { ink, ...under };
  };
  const DARK = 'rgb(29, 26, 22)';
  const LIGHT = 'rgb(245, 241, 234)';
  for (const [os, id] of [['iOS', 'phone'], ['iOS', 'iphone-duo'], ['Android', 'galaxy-fold']]) {
    await p.click('[aria-label="Device style"] button:text-is("' + os + '")');
    await p.selectOption('select[aria-label="Which phone"]', id);
    for (const turned of [false, true]) {
      if (turned) await p.click('button[aria-label="Turn it on its side"]');
      const name = id + (turned ? ', turned' : '');
      await canvas.getByText('Architects since 2009').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
      const light = await look();
      check(light.top === LIGHT && light.left === LIGHT && light.right === LIGHT && light.ink === 'rgb(0, 0, 0)', name + ': dark text on the light bars ' + JSON.stringify(light));
      await canvas.getByText('Listen for a season').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await inCanvas(() => {
        const list = [...document.querySelectorAll('#root *')].find((e) => e.scrollTop > 0);
        const part = [...list.querySelectorAll('div')].find((e) => getComputedStyle(e).backgroundColor === 'rgb(29, 26, 22)' && e.clientWidth === innerWidth);
        list.scrollTop += part.getBoundingClientRect().top - list.getBoundingClientRect().top + 60;
      });
      const dark = await look();
      check(dark.top === LIGHT && dark.left === DARK && dark.right === DARK && dark.ink === 'rgb(0, 0, 0)', name + ': over the dark part, the header keeps its color at the top, and dark to both sides ' + JSON.stringify(dark));
      await p.locator('[data-device-box]').screenshot({ path: 'shots/bars-' + id + (turned ? '-turned' : '') + '.png' });
      if (turned) await p.click('button[aria-label="Turn it upright"]');
    }
  }
  await p.context().close();
}

await Promise.all([small('html'), small('react'), small('native')]);
await Promise.all([wide('html'), wide('react'), wide('native'), bars()]);
await b.close();
finish();
