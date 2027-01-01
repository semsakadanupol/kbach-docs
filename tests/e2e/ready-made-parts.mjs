// The pages for beginners, in Chromium: what's in Ready-made parts opens and closes as the page says,
// the text in every example can be read in light and dark (WCAG AA), nothing on a phone goes past the
// side, and the box on "Every class" finds classes.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = 'http://localhost:5176';
const PAGES = ['introduction', 'first-page', 'words', 'responsive-design', 'reset', 'buttons', 'cards', 'badges-and-alerts', 'nav-bars', 'menus-and-dialogs', 'form-layouts', 'page-sections', 'loading-and-empty', 'all-classes', 'all-variants'];
const b = await chromium.launch();

/** Each example's texts too faint for their background, and what reaches past the screen. */
function faults() {
  const ctx = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const rgba = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, bl, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, bl, a / 255];
  };
  const over = (top, under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3]));
  const light = (c) => {
    const [r, g, bl] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const behind = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) layers.push(rgba(getComputedStyle(e).backgroundColor));
    return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255]);
  };
  const out = [];
  for (const canvas of document.querySelectorAll('[data-preview-canvas]')) {
    for (const el of canvas.querySelectorAll('*')) {
      const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join('');
      if (!text || !el.checkVisibility() || el.closest('[disabled], [aria-hidden=true]')) continue;
      const style = getComputedStyle(el);
      const back = behind(el);
      const [x, y] = [light(over(rgba(style.color), back)), light(back)].sort((p, q) => q - p);
      const size = parseFloat(style.fontSize);
      const needed = size >= 24 || (size >= 18.66 && style.fontWeight >= 700) ? 3 : 4.5;
      const ratio = (x + 0.05) / (y + 0.05);
      if (ratio < needed) out.push(`"${text.slice(0, 30)}" ${ratio.toFixed(2)}`);
    }
  }
  const wide = document.documentElement.scrollWidth - innerWidth;
  if (wide > 0) out.push('the page scrolls sideways by ' + wide + 'px');
  return out;
}

await Promise.all(
  ['light', 'dark'].map(async (scheme) => {
    const phone = scheme === 'dark';
    const c = await b.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 900 }, reducedMotion: 'reduce', colorScheme: scheme });
    await c.addInitScript((s) => localStorage.setItem('kbach-theme', s), scheme);
    const p = await c.newPage();
    const errors = pageErrors(p);
    for (const page of PAGES) {
      await p.goto(`${BASE}/${page}`, { waitUntil: 'load' });
      await p.waitForTimeout(250);
      const bad = await p.evaluate(faults);
      check(bad.length === 0, `${page}, ${scheme}, ${phone ? 'phone' : 'desktop'}: its examples can be read, nothing past the side ${bad.join(' | ')}`);
    }
    check(errors.length === 0, `${scheme}: no errors ${errors.join(' | ')}`);
    await c.close();
  }),
);

const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await p.goto(BASE + '/menus-and-dialogs', { waitUntil: 'networkidle' });
await p.getByRole('button', { name: 'Options' }).click();
const menu = await p.evaluate(() => {
  const el = document.querySelector('#part-menu');
  const [m, t] = [el, document.querySelector('[popovertarget="part-menu"]')].map((e) => e.getBoundingClientRect());
  return { open: el.matches(':popover-open'), left: Math.abs(m.left - t.left), gap: m.top - t.bottom };
});
check(menu.open && menu.left < 1 && Math.abs(menu.gap - 8) < 1, 'the menu opens 8px under its button, the left edges in line ' + JSON.stringify(menu));
await p.keyboard.press('Escape');
check(!(await p.evaluate(() => document.querySelector('#part-menu').matches(':popover-open'))), 'Esc closes the menu');
const dialog = p.locator('dialog[aria-labelledby=ask-title]');
await p.getByRole('button', { name: 'Delete photo' }).click();
const box = await dialog.boundingBox();
check(Math.abs(box.x + box.width / 2 - 640) < 10 && Math.abs(box.y + box.height / 2 - 450) < 10, 'the dialog opens in the middle of the window ' + JSON.stringify(box));
await dialog.getByRole('button', { name: 'Keep it' }).click();
check(!(await dialog.isVisible()), 'its button closes it');
await p.getByRole('button', { name: 'Open the menu' }).click();
await p.waitForTimeout(900);
const drawer = await p.locator('dialog[aria-label=Menu]').boundingBox();
check(drawer.y === 0 && Math.round(drawer.height) === 900 && drawer.x > 900, 'the drawer is as tall as the window, at the right ' + JSON.stringify(drawer));
await p.keyboard.press('Escape');
await p.locator('summary', { hasText: 'Can I pay with KHQR?' }).click();
check((await p.locator('details[name=questions][open]').count()) === 1, 'only one question is open at a time');

await p.goto(BASE + '/all-classes', { waitUntil: 'networkidle' });
const find = p.getByRole('searchbox', { name: 'Find a class' });
const shown = () => p.$$eval('[data-prose] tbody tr', (rows) => rows.filter((r) => r.checkVisibility()).map((r) => r.cells[0].textContent));
const all = (await shown()).length;
for (const [query, row] of [['p-4', 'p-*'], ['round corners', 'rounded'], ['bg-blue-6', 'bg-*'], ['center', 'mx-*'], ['hide', 'hidden']]) {
  await find.fill(query);
  const rows = await shown();
  check(rows.length < all / 3 && rows.some((r) => r.includes(row)), `"${query}" finds ${row} (${rows.length} of ${all} rows)`);
}
await find.fill('zzzz');
check((await shown()).length === 0 && (await p.getByRole('status').filter({ hasText: 'Nothing found' }).isVisible()), 'a word that is nowhere says so');
await find.fill('');
check((await shown()).length === all, 'an empty box shows everything again');
await b.close();
finish();
