// Everything that opens over a page also closes with a movement (src/lib/leave.ts, or a transition
// for the two drawers), in Chromium, Firefox and WebKit: the menus, popups, sheets and drawers of
// the site and of the playground. The movement has to run to its end, and then the overlay is gone
// and leaves nothing in the page. With reduced motion it goes at once.
import { chromium, firefox, webkit } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = 'http://localhost:5176';
const button = (name) => (p) => p.getByRole('button', { name }).filter({ visible: true }).first().click();
const escape = (p) => p.keyboard.press('Escape');
const files = (p) => p.keyboard.press('Control+p');
const PHONE = { width: 390, height: 844 };
const WIDE = { width: 1720, height: 1000 }; // (WebKit's Windows build lays a page out about 10% narrower)
/** [what it is, page, screen, how it opens, the part that moves, how it closes] */
const OVERLAYS = [
  ['search', '/installation', WIDE, button('Search the docs'), '[role="dialog"][aria-label="Search"] [data-leave]', escape],
  ['navigation drawer', '/installation', PHONE, button('Open navigation'), '.z-40.fixed > .touch-pan-y', button('Close navigation')],
  ['icon popup', '/kbach-icons?icon=bell', WIDE, null, 'dialog.kb-popup', escape],
  ['icon popup, phone', '/kbach-icons?icon=bell', PHONE, null, 'dialog.kb-popup', escape],
  ['version menu', '/installation', WIDE, button(/^Version/), '[data-leave]:has([aria-label="Versions"])', escape],
  ['on this page', '/installation', PHONE, button(/^On this page/), '#on-this-page', escape],
  ['groups drawer', '/kbach-icons', PHONE, button(/^Groups:/), '.kb-drawer [data-panel]', button('Close the groups')],
  ['designs', '/playground', WIDE, (p) => p.click('button[aria-haspopup="dialog"]'), '[role="dialog"][aria-label="Designs"] [data-leave]', escape],
  ['designs sheet, phone', '/playground', PHONE, (p) => p.click('button[aria-haspopup="dialog"]'), '[role="dialog"][aria-label="Designs"] [data-leave]', escape],
  ['playground navigation', '/playground', PHONE, button('Open navigation'), '.z-40.fixed > .touch-pan-y', button('Close navigation')],
  ['playground menu', '/playground', WIDE, (p) => p.click('button:text-is("Menu")'), '[role="dialog"][aria-label="Menu"]', escape],
  ['playground menu, phone', '/playground', PHONE, (p) => p.click('button:text-is("Menu")'), '[role="dialog"][aria-label="Menu"]', escape],
  ['file list', '/playground', WIDE, files, '[role="dialog"][aria-label="Go to a file"]', escape],
  ['file menu', '/playground', WIDE, async (p) => { await p.click('button[aria-label="All files"]'); await p.click('nav[aria-label="Explorer"] button[data-path="index.html"]', { button: 'right' }); }, '[role="menu"][aria-label="index.html"]', escape],
];
const REDUCED = ['search', 'groups drawer', 'designs', 'playground menu'];

async function watch(p, [name, , , , selector, close], what, reduced) {
  const panel = await p.waitForSelector(selector, { state: 'visible', timeout: 10000 });
  await p.waitForTimeout(500);
  // (opened all the way: a busy computer can still be at it)
  await panel.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {}))));
  // the animation (leave.ts) or the transition (the drawers) that takes it away, by its own events:
  // counting frames would depend on how busy the computer is
  await panel.evaluate((el) => {
    const log = (window.closing = { ran: 0, ended: 0, ms: 0 });
    const animate = el.animate;
    el.animate = function (frames, timing) {
      const a = animate.call(el, frames, timing);
      log.ran++;
      log.ms = timing.duration;
      void a.finished.then(() => log.ended++);
      return a;
    };
    const mine = (e) => e.target === el && ['transform', 'translate'].includes(e.propertyName);
    el.addEventListener('transitionrun', (e) => mine(e) && log.ran++);
    el.addEventListener('transitionend', (e) => mine(e) && (log.ended++, (log.ms = e.elapsedTime * 1000)));
    window.isGone = () => {
      const r = el.getBoundingClientRect();
      const seen = el.isConnected && r.width > 0 && r.right > 1 && r.top < innerHeight - 1 && el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
      return !seen && !document.querySelector('[data-leaving]');
    };
  });
  await close(p);
  const gone = await p.waitForFunction(() => window.isGone() && window.closing.ran === window.closing.ended, null, { timeout: 5000 }).then(() => true, () => false);
  await p.waitForTimeout(100);
  const { ran, ended, ms } = await p.evaluate(() => window.closing);
  if (reduced) check(ran === 0 && gone, what + ', reduced motion: ' + name + ' closes at once');
  else check(ran === 1 && ended === 1 && ms >= 100 && ms <= 400 && gone, what + ': ' + name + ' closes with a movement, then is gone (' + Math.round(ms) + 'ms' + (ran === 1 && ended === 1 ? '' : ', ran ' + ran + ', ended ' + ended) + (gone ? '' : ', still there') + ')');
}

const errors = [];
async function run(browser, what, overlays, reduced) {
  const c = await browser.newContext({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  for (const overlay of overlays) {
    const [name, url, screen, open] = overlay;
    const p = await c.newPage();
    pageErrors(p, errors);
    await p.setViewportSize(screen);
    await p.goto(BASE + url, { waitUntil: 'load' });
    if (url === '/playground') await p.waitForSelector('iframe[title="Playground canvas"]', { state: 'attached' });
    await p.waitForTimeout(800);
    try {
      await open?.(p);
      await watch(p, overlay, what, reduced);
    } catch (e) {
      check(false, what + ': ' + name + ': ' + e.message.split('\n')[0]);
    }
    await p.close();
  }
  await c.close();
}

await Promise.all(
  Object.entries({ Chromium: chromium, Firefox: firefox, WebKit: webkit }).map(async ([what, type]) => {
    const browser = await type.launch();
    await run(browser, what, OVERLAYS, false);
    if (type === chromium) await run(browser, what, OVERLAYS.filter((o) => REDUCED.includes(o[0])), true);
    await browser.close();
  }),
);
check(errors.length === 0, 'no page errors (' + [...new Set(errors)].join(' | ') + ')');
finish();
