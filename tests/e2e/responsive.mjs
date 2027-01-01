// Every kind of page, at every size from a small phone to a wide desktop, with a finger and with a
// mouse, and with what opens on it open (the menus, the search, the icons' popup and drawer):
// nothing goes past the side of the screen, no control is cut off or out of reach, and a button's
// or tab's short label stays on one line.
import { chromium } from 'playwright';
import { check, finish } from './check.js';
import { openFile } from './studio.js';

const BASE = 'http://localhost:5176';
/** [width, height, a touch screen]. 594 is a narrow desktop window; 639/640, 767/768 and 1023/1024 are each side of a breakpoint. */
const SCREENS = [
  [320, 568, true], [344, 882, true], [360, 740, true], [375, 667, true], [390, 844, true], [430, 932, true],
  [480, 800, false], [594, 900, false], [639, 900, false], [640, 900, false], [700, 800, false], [767, 1024, true], [768, 1024, true],
  [820, 1180, true], [844, 390, true], [912, 1368, true], [1023, 768, false], [1024, 768, true], [1100, 700, false],
  [1280, 720, false], [1440, 900, false], [1920, 1080, false], [2560, 1440, false],
];
const press = (name) => (p) => p.getByRole('button', { name }).filter({ visible: true }).first().click();
/** A page, or a page with something open on it. `max`/`min`: only at widths that have it. */
const VIEWS = [
  ['home', '/'],
  ['menu', '/', press('Open navigation'), { max: 639 }],
  ['search', '/', press('Search the docs')],
  ['docs', '/installation'],
  ['docs menu', '/installation', press('All pages'), { min: 640, max: 1023 }],
  ['docs, on this page', '/sizing', press(/^On this page/), { max: 1279 }],
  ['flexbox', '/flexbox'],
  ['version menu', '/sizing', press(/^Version/), { min: 1024 }],
  ['reference table', '/spacing'],
  ['layout in pictures', '/layout'],
  ['forms', '/forms'],
  ['device and settings', '/media-queries'],
  ['every class', '/all-classes'],
  ['nav bars', '/nav-bars'],
  ['form layouts', '/form-layouts'],
  ['page sections', '/page-sections'],
  ['icons docs', '/icons'],
  ['icons', '/kbach-icons'],
  ['logos', '/kbach-icons?set=brands'],
  ['long group', '/kbach-icons?set=brands&group=flights-hotels-and-delivery'],
  ['groups drawer', '/kbach-icons', press(/^Groups:/), { max: 1023 }],
  ['icon popup', '/kbach-icons?icon=bell'],
  ['icon popup, long name', '/kbach-icons?icon=arrow-down-right&look=duotone', (p) => p.getByRole('radio', { name: 'HTML' }).click()],
  ['icon popup, longest code', '/kbach-icons?icon=arrow-down-right&look=duotone', async (p) => {
    const popup = p.locator('dialog[open]');
    await popup.getByRole('radio', { name: 'Duotone' }).click();
    await popup.getByRole('button', { name: 'sparkle', exact: true }).click();
    await popup.getByRole('radio', { name: '48 pixels' }).click();
  }],
  ['logo popup', '/kbach-icons?set=brands&icon=hugging-face'],
  ['not found', '/no-such-page'],
  ['playground', '/playground'],
];

/** What's wrong with the page as it is now. */
function faults() {
  const out = [];
  const say = (what, el) => out.push(what + ': <' + el.tagName.toLowerCase() + '> "' + (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) + '"');
  const wide = document.documentElement.scrollWidth - innerWidth;
  if (wide > 0) out.push('the page scrolls sideways by ' + wide + 'px');
  // what's on top is what can be used: a dialog, else the page
  const open = [...document.querySelectorAll('dialog[open], [role=dialog]')].filter((d) => d.checkVisibility({ visibilityProperty: true }));
  const root = open.at(-1) ?? document.body;
  for (const el of root.querySelectorAll('a, button, [role=radio], [role=tab], input')) {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest('[aria-hidden=true], [inert], .cm-editor, .sr-only')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    // cut off by the side of the screen, or of a box that hides it or shows no way to scroll to it
    let left = 0;
    let right = innerWidth;
    for (let box = el.parentElement; box && box !== document.documentElement; box = box.parentElement) {
      const s = getComputedStyle(box);
      if (s.overflowX === 'visible') continue;
      if (/auto|scroll/.test(s.overflowX) && box.scrollWidth > box.clientWidth + 1 && (box.offsetHeight - box.clientHeight > 4 || box.hasAttribute('data-scrolls'))) {
        left = -Infinity;
        right = Infinity;
        break;
      }
      const b = box.getBoundingClientRect();
      left = Math.max(left, b.left);
      right = Math.min(right, b.right);
    }
    if (r.left < left - 1.5 || r.right > right + 1.5) say('cut off', el);
    // a short label on more than one line
    const label = el.textContent.trim();
    if (el.matches('button, [role=radio], [role=tab], header a, nav[aria-label=Site] a') && label && label.length <= 24 && !el.querySelector('p, br')) {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent.trim() || n.parentElement.closest('.sr-only')) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        if (new Set([...range.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top))).size > 1) say('its label wraps', el);
      }
    }
  }
  const body = document.querySelector('dialog[open] [data-popup-body]');
  return { out: [...new Set(out)], scrolls: body ? body.scrollHeight - body.clientHeight : 0 };
}

const b = await chromium.launch();
const found = new Map();
const popups = [];
let looked = 0;
const jobs = SCREENS.map((s) => async () => {
  const [width, height, touch] = s;
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  for (const [name, path, act, { min = 0, max = Infinity } = {}] of VIEWS) {
    if (width < min || width > max) continue;
    await p.goto(BASE + path, { waitUntil: 'load' });
    // the page has started once its theme button works; the icons page then opens what the address names
    await p.waitForFunction(() => document.querySelector('main, .cm-editor') && Object.keys(document.querySelector('button') ?? {}).some((k) => k.startsWith('__react')), null, { timeout: 20000 });
    if (/icon=/.test(path)) await p.locator('dialog[open]').waitFor({ timeout: 10000 });
    if (act) await act(p);
    await p.waitForTimeout(250);
    const { out, scrolls } = await p.evaluate(faults);
    looked++;
    for (const f of out) found.set(name + ': ' + f, [...(found.get(name + ': ' + f) ?? []), width]);
    // the icons' popup fits without scrolling (a phone on its side, or one as small as 568px, has no room)
    if (name.includes('popup') && scrolls > 0) popups.push([name, width, height, scrolls]);
  }
  await ctx.close();
});
await Promise.all(Array.from({ length: 2 }, async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await job(); }));
// a row of tabs wider than its room: a mouse wheel reaches its end, and the cut edge fades
const strip = await (async () => {
  const p = await b.newPage({ viewport: { width: 1100, height: 700 } });
  await p.goto(BASE + '/playground', { waitUntil: 'load' });
  // (it opens with the design's own two: more of them, then the first again)
  await p.waitForSelector('.cm-content');
  for (const name of ['kbach.config.js', 'kbach.css', 'native-styles.js', 'README.md', 'index.html']) await openFile(p, name);
  const row = p.locator('[role=tablist][aria-label=Files][data-scrolls]');
  await row.waitFor();
  const at = () => row.evaluate((el) => ({ left: el.scrollLeft, room: el.scrollWidth - el.clientWidth, mask: el.style.maskImage }));
  const before = await at();
  await row.hover();
  for (let i = 0; i < 10; i++) await p.mouse.wheel(0, 100);
  await p.waitForFunction(() => { const el = document.querySelector('[role=tablist][aria-label=Files]'); return el.scrollLeft >= el.scrollWidth - el.clientWidth - 1; }, null, { timeout: 3000 }).catch(() => {});
  return { before, after: await at() };
})();
await b.close();

check(strip.before.left === 0 && /calc\(100% - 24px\)/.test(strip.before.mask), 'the playground’s file tabs fade where there are more: ' + strip.before.mask);
check(strip.after.left >= strip.after.room - 1, 'a mouse wheel scrolls them to the end: ' + strip.after.left + ' of ' + strip.after.room);
check(looked > 300, looked + ' views looked at, on ' + SCREENS.length + ' screens');
check(found.size === 0, 'nothing is cut off, out of reach or wrapped' + [...found].map(([f, at]) => '\n  ' + f + ' (at ' + at.sort((x, y) => x - y).join(', ') + ')').join(''));
const tight = popups.filter(([, , height]) => height > 640);
check(tight.length === 0, 'the icons’ popup never scrolls on a screen taller than 640px' + tight.map((t) => '\n  ' + t.join(' ')).join(''));
finish();
