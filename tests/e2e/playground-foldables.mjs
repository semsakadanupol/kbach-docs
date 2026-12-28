// The phones, foldables and tablets under the result (devices.ts), with the three React Native
// designs on every one of them.
//
// - the list has the system's own models; a pick is remembered; Unfold is there for a foldable only
// - unfolding gives the app the inner screen's size and safe area with no reload, so max-md: and
//   md: classes change on their own; an iPhone Duo keeps its bars in a column on the right
// - each design fits every screen, closed, open and turned: nothing past the edge or under the bars
// - open, their parts sit side by side
import { mkdirSync } from 'fs';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { menu } from './studio.js';

mkdirSync('shots', { recursive: true });
const BASE = 'http://localhost:5176/playground';
const b = await chromium.launch();
const PHONE = 'select[aria-label="Which phone"]';
const FOLD = 'section[aria-label="Result"] button:text-matches("^(Unf|F)old$")';
const START = { atelier: 'See the work', ledger: 'Good morning, Sam', tempo: 'Playlist' };

async function open(design, viewport = { width: 1500, height: 950 }, options = {}) {
  const p = await (await b.newContext({ viewport, reducedMotion: 'reduce', ...options })).newPage();
  const errors = pageErrors(p);
  await p.goto(BASE + '#example=' + design + '&mode=native', { waitUntil: 'networkidle' });
  const canvas = p.frameLocator('iframe[title="Playground canvas"]');
  await canvas.getByText(START[design], { exact: true }).first().waitFor({ timeout: 40000 });
  const inCanvas = (fn, arg) => canvas.locator('body').evaluate(fn, arg);
  const system = (name) => p.click('[aria-label="Device style"] button:text-is("' + name + '")');
  return { p, errors, inCanvas, system };
}
const size = (inCanvas) => inCanvas(() => innerWidth + 'x' + innerHeight);
const settled = async (p, inCanvas, want) => {
  for (let i = 0; i < 40 && (await size(inCanvas)) !== want; i++) await p.waitForTimeout(50);
  await p.waitForTimeout(150);
};

/** What's past the screen's edge, or under the bars on its sides (a row to swipe is meant to be). */
const outside = () => {
  const safe = window.__kbSafeArea;
  const bad = [];
  const walk = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement;
    let swiped = false;
    for (let a = el; a; a = a.parentElement) swiped ||= a.scrollWidth > a.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(a).overflowX);
    if (swiped) continue;
    const r = document.createRange();
    r.selectNodeContents(walk.currentNode);
    const cut = getComputedStyle(el).textOverflow === 'ellipsis' ? el.getBoundingClientRect() : r.getBoundingClientRect();
    if (cut.width && (cut.right > innerWidth - safe.right + 1 || cut.left < safe.left - 1)) bad.push(el.textContent.slice(0, 30));
  }
  // a picture in a row stays in it (a sparkline beside a long number)
  for (const svg of document.querySelectorAll('#root svg')) {
    const row = svg.parentElement;
    if (getComputedStyle(row).flexDirection === 'row' && svg.getBoundingClientRect().right > row.getBoundingClientRect().right + 1) bad.push('a picture past its row: ' + row.textContent.slice(0, 20));
  }
  if (document.documentElement.scrollWidth > innerWidth) bad.push('the page scrolls sideways');
  return bad;
};

async function everyScreen(design) {
  const { p, errors, inCanvas, system } = await open(design);
  await inCanvas(() => (window.sameApp = true));
  for (const os of ['iOS', 'Android'])
    for (const device of ['Phone', 'Tablet']) {
      await system(os);
      await p.click('[aria-label="Size"] button:text-is("' + device + '")');
      const list = 'select[aria-label="Which ' + device.toLowerCase() + '"]';
      const models = await p.$$eval(list + ' option', (els) => els.map((e) => ({ id: e.value, text: e.textContent })));
      const bad = [];
      let seen = 0;
      for (const m of models) {
        await p.selectOption(list, m.id);
        const sizes = [...m.text.matchAll(/(\d+)×(\d+)/g)].map((x) => [x[1], x[2]]);
        for (const [i, [w, h]] of sizes.entries()) {
          if (i === 1) await p.click(FOLD);
          for (const turned of [false, true]) {
            if (turned) await p.click('button[aria-label="Turn it on its side"]');
            const want = turned ? h + 'x' + w : w + 'x' + h;
            await settled(p, inCanvas, want);
            seen++;
            const got = await size(inCanvas);
            const out = await inCanvas(outside);
            if (got !== want || out.length) bad.push([m.id, want, got, ...out]);
            if (m.id === 'iphone-duo' || m.id === 'galaxy-fold') await p.locator('[data-device-box]').screenshot({ path: `shots/fold-${design}-${m.id}-${want}.png` });
            if (turned) await p.click('button[aria-label="Turn it upright"]');
          }
          if (i === 1) await p.click(FOLD);
        }
      }
      check(bad.length === 0, `${design}: fits all ${seen} ${os} ${device.toLowerCase()} screens, closed, open and turned ` + JSON.stringify(bad.slice(0, 6)));
    }
  check((await inCanvas(() => window.sameApp)) === true, design + ': no reload in all of it, so the app keeps its state');
  check(errors.length === 0, design + ': no page errors ' + JSON.stringify(errors));
  await p.context().close();
}

async function controls() {
  const { p, inCanvas, system } = await open('ledger');
  const tops = (names) => inCanvas((_, ns) => ns.map((n) => Math.round([...document.querySelectorAll('#root *')].find((e) => !e.childElementCount && e.textContent === n).getBoundingClientRect().top)), names);
  await system('iOS');
  check((await size(inCanvas)) === '390x844' && (await p.locator(FOLD).count()) === 0, 'it starts on the plain phone, 390×844, with nothing to unfold');
  await p.selectOption(PHONE, 'iphone-duo');
  await settled(p, inCanvas, '466x678');
  check((await size(inCanvas)) === '466x678' && (await p.locator(FOLD).innerText()) === 'Unfold', 'iPhone Duo: 466×678 closed, and Unfold');
  check((await p.locator('[data-status-rail]').count()) === 1 && (await inCanvas(() => JSON.stringify(window.__kbSafeArea))) === '{"top":0,"right":84,"bottom":34,"left":0}', 'its clock and camera are in a column on the right, and the app’s safe area says so');
  const stacked = await tops(['Balance', 'Income']);
  await p.click(FOLD);
  await settled(p, inCanvas, '951x669');
  const beside = await tops(['Balance', 'Income']);
  check((await size(inCanvas)) === '951x669' && (await inCanvas(() => screen.orientation.type)) === 'landscape-primary', 'opened: 951×669, landscape as it’s held');
  check(stacked[0] < stacked[1] && Math.abs(beside[0] - beside[1]) < 3, 'opened, the numbers sit side by side ' + JSON.stringify({ stacked, beside }));
  check((await p.locator('[data-hinge]').count()) === 1, 'opened, the hinge is on the frame');
  await menu(p, 'fold');
  await settled(p, inCanvas, '466x678');
  check((await size(inCanvas)) === '466x678', 'the Menu folds it too');
  await system('Android');
  const names = await p.$$eval(PHONE + ' option', (els) => els.map((e) => e.textContent).join(' '));
  check(/Galaxy Z Fold8/.test(names) && /Pixel 10 Pro Fold/.test(names) && !/iPhone/.test(names) && (await size(inCanvas)) === '390x844', 'Android has its own phones, and its own pick');
  await system('iOS');
  await p.reload({ waitUntil: 'networkidle' });
  check((await p.inputValue(PHONE)) === 'iphone-duo', 'the phone picked is remembered');
  await p.context().close();

  // on a phone the switches take two rows, inside the result and clear of the device
  const small = await open('ledger', { width: 360, height: 740 }, { isMobile: true, hasTouch: true });
  await small.system('Android');
  await small.p.selectOption(PHONE, 'galaxy-fold');
  await small.p.click(FOLD);
  await small.p.waitForTimeout(700);
  const at = await small.p.evaluate(() => {
    const box = (s) => document.querySelector(s).getBoundingClientRect();
    const [list, style, nav, device] = ['select[aria-label="Which phone"]', '[aria-label="Device style"]', '[aria-label="Android navigation"]', '[data-device-box]'].map(box);
    return { clear: device.bottom <= list.top, right: Math.max(list.right, nav.right) <= innerWidth, rows: style.top >= list.bottom, wide: document.documentElement.scrollWidth <= innerWidth };
  });
  check(Object.values(at).every(Boolean), 'on a phone 360 wide the switches fit, under the device ' + JSON.stringify(at));
  await small.p.screenshot({ path: 'shots/fold-on-phone.png' });
  await small.p.context().close();
}

await Promise.all([controls(), ...Object.keys(START).map(everyScreen)]);
await b.close();
finish();
