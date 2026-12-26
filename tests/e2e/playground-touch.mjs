// Touch: all 27 examples (nine designs in three kinds) on a phone, in real Chromium.
//
// - every button, link and field is at least 44px each way, a finger's size: the box itself, or
//   with the hit area an absolute ::after grows past it (Kbach's after:absolute after:-inset-3)
// - a React Native app's safe area (react-native-safe-area-context, the preview's stand-in): the
//   insets are the device frame's bars, upright and turned, on an iPhone and on Android with 3
//   buttons, and the app follows them without a reload; a web page's are zero (the bars are
//   around it)
import { chromium } from 'playwright';
import { fileURLToPath } from 'url';
import { check, finish, pageErrors } from './check.js';
import folders from '../../scripts/example-folder.cjs';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const newPage = async () => (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
const p = await newPage();
const errors = pageErrors(p);
const frame = (page = p) => page.frames().find((f) => f !== page.mainFrame() && f.url() === 'about:srcdoc');
const inCanvas = async (fn, arg, page = p) => {
  for (let i = 0; i < 80; i++) {
    try {
      return await frame(page).evaluate(fn, arg);
    } catch {
      await page.waitForTimeout(100);
    }
  }
};

/** The targets under 44px on the canvas, as "width×height name". */
const smallTargets = (page) =>
  inCanvas(() => {
    const sel = 'a[href], button, input:not([type=hidden]), select, textarea, summary, label:has(input), [role=tab], [role=button], [tabindex]:not([tabindex="-1"])';
    const out = [];
    for (const el of document.querySelectorAll(sel)) {
      if (el.matches('.sr-only')) continue;
      let r = el.getBoundingClientRect();
      if (!r.width || !r.height || !el.checkVisibility()) continue;
      // (a link in running text is exempt, as WCAG has it)
      if (el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.parentElement.closest('p')) continue;
      const a = getComputedStyle(el, '::after');
      if (a.position === 'absolute' && a.content !== 'none') {
        let box = el;
        while (box && getComputedStyle(box).position === 'static') box = box.parentElement;
        const c = (box || document.documentElement).getBoundingClientRect();
        const px = (v) => (v === 'auto' ? 0 : parseFloat(v));
        const hit = { left: c.left + px(a.left), top: c.top + px(a.top), right: c.right - px(a.right), bottom: c.bottom - px(a.bottom) };
        r = { width: Math.max(r.right, hit.right) - Math.min(r.left, hit.left), height: Math.max(r.bottom, hit.bottom) - Math.min(r.top, hit.top) };
      }
      if (r.width < 44 || r.height < 44) out.push(Math.round(r.width) + '×' + Math.round(r.height) + ' ' + (el.getAttribute('aria-label') || el.textContent.trim().replace(/\s+/g, ' ').slice(0, 24) || el.tagName));
    }
    return out;
  }, undefined, page);

/** Opens an example on the phone (the reader's last device is remembered, so once is enough). */
async function open(id, kind, page = p) {
  await page.goto('about:blank');
  await page.goto(BASE + '/playground?touch=' + id + kind + '#example=' + id + '&mode=' + kind, { waitUntil: 'networkidle' });
  await page.waitForSelector('iframe[title="Playground canvas"]');
  const phone = page.locator('[role="group"][aria-label="Canvas size"] button[aria-label="Phone"]');
  if ((await phone.getAttribute('aria-pressed')) !== 'true') await phone.click();
  await inCanvas(() => document.fonts.ready.then(() => true), undefined, page);
  await page.waitForTimeout(1500);
}
const tapIn = (text, page) => frame(page).getByText(text, { exact: true }).first().click();

// --- every example's first screen, and the second one of two; none scrolls sideways, on a phone or
// a tablet (a glow or a turning badge past the edge would make it). Three at a time.
const SECOND = { mint: ['Send', 'the send sheet'], basil: ['Green goddess bowl', 'a recipe'] };
const examples = folders.listExamples(fileURLToPath(new URL('../../content/playground/', import.meta.url)));
const size = (page, name) => page.click('[role="group"][aria-label="Canvas size"] button[aria-label="' + name + '"]');
// (a React Native screen scrolls in a box of its own: that one may not go sideways either; a row meant to has no height to scroll)
const wide = (page) =>
  inCanvas(() => {
    const down = [...document.querySelectorAll('#root div')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientWidth > innerWidth * 0.6 && e.scrollHeight > e.clientHeight + 1);
    return Math.max(...[document.documentElement, ...down].map((e) => e.scrollWidth - e.clientWidth));
  }, undefined, page);
const sideways = [];
await Promise.all(
  [0, 1, 2].map(async () => {
    const page = await newPage();
    pageErrors(page, errors);
    for (let next = examples.shift(); next; next = examples.shift()) {
      const { id, kind } = next;
      const name = id + ' in ' + kind;
      await open(id, kind, page);
      const small = await smallTargets(page);
      check(small?.length === 0, name + ': every target is at least 44×44 on a phone (' + JSON.stringify(small) + ')');
      const phone = await wide(page);
      if (SECOND[id]) {
        const [tap, what] = SECOND[id];
        await tapIn(tap, page);
        await page.waitForTimeout(900);
        const more = await smallTargets(page);
        check(more?.length === 0, name + ', ' + what + ': every target is at least 44×44 (' + JSON.stringify(more) + ')');
      }
      await size(page, 'Tablet');
      await page.waitForTimeout(1000);
      const tablet = await wide(page);
      await size(page, 'Phone');
      if (phone > 0 || tablet > 0) sideways.push(name + ': ' + phone + 'px on a phone, ' + tablet + 'px on a tablet');
    }
    await page.close();
  }),
);
check(sideways.length === 0, 'no example is wider than the screen, on a phone or a tablet (' + JSON.stringify(sideways) + ')');

// --- the safe area: a web page's is zero
await open('aurora', 'html');
check(JSON.stringify(await inCanvas(() => window.__kbSafeArea)) === '{"top":0,"right":0,"bottom":0,"left":0}', 'a web page on a phone: its safe area is zero (the bars are around it)');

// --- a React Native app's: the bars' room, and Stride's tab bar floats above the home bar
await open('stride', 'native');
const style = (sys) => p.click('[aria-label="Device style"] button:nth-child(' + (sys === 'apple' ? 1 : 2) + ')');
const app = () =>
  inCanvas(() => {
    // (the open tab's name, beside its icon; the week chart's caption says Today too)
    const label = [...document.querySelectorAll('div')].find((d) => d.childElementCount === 0 && d.textContent === 'Today' && d.previousElementSibling?.tagName === 'svg');
    const bar = label?.parentElement?.parentElement?.getBoundingClientRect();
    const greeting = [...document.querySelectorAll('div')].find((d) => d.childElementCount === 0 && d.textContent === 'Tuesday, Dec 24')?.getBoundingClientRect();
    return {
      safe: window.__kbSafeArea,
      bar: bar && { bottom: Math.round(innerHeight - bar.bottom), left: Math.round(bar.left), right: Math.round(innerWidth - bar.right) },
      top: greeting && Math.round(greeting.top),
      left: greeting && Math.round(greeting.left),
    };
  });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
await style('apple');
await p.waitForTimeout(700);
let now = await app();
check(same(now.safe, { top: 47, right: 0, bottom: 34, left: 0 }), 'iPhone: the safe area is the status bar and the home bar (' + JSON.stringify(now.safe) + ')');
check(now.bar?.bottom === 42 && now.bar.left === 20 && now.bar.right === 20 && now.top >= 47 + 16, 'iPhone: the tabs float 8px over the home bar, the screen starts under the status bar (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Rotate to landscape"]');
await p.waitForTimeout(1000);
now = await app();
check(same(now.safe, { top: 24, right: 0, bottom: 21, left: 48 }), 'iPhone, turned: the camera’s side, a shorter status bar and home bar (' + JSON.stringify(now.safe) + ')');
// (turned, the phone is wide: the tabs and the screen keep a phone's width, centered in the safe area)
const centered = (n) => n.bar && Math.abs(n.bar.left - n.safe.left - (n.bar.right - n.safe.right)) <= 1;
check(now.bar?.bottom === 29 && centered(now) && now.left >= 48 + 20, 'iPhone, turned: the tabs and the screen keep beside the camera, without a reload (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Rotate to portrait"]');
await style('android');
await p.click('[aria-label="Android navigation"] button:has-text("3 buttons")');
await p.waitForTimeout(900);
now = await app();
check(same(now.safe, { top: 32, right: 0, bottom: 48, left: 0 }) && now.bar?.bottom === 56, 'Android, 3 buttons: the buttons’ bar is the bottom inset, and the tabs float above it (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Rotate to landscape"]');
await p.waitForTimeout(1000);
now = await app();
check(same(now.safe, { top: 26, right: 48, bottom: 0, left: 32 }) && now.bar?.bottom === 16 && centered(now), 'Android, 3 buttons, turned: the buttons on the right are the right inset, and with none below the tabs keep 16px (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Rotate to portrait"]');
await p.click('[aria-label="Android navigation"] button:has-text("Gestures")');

// --- a tablet: Stride's bars stay bars, its tabs keep a phone's width; Mint keeps a phone's column
await p.click('[role="group"][aria-label="Canvas size"] button[aria-label="Tablet"]');
await p.waitForTimeout(1500);
const tablet = await inCanvas(() => {
  const label = [...document.querySelectorAll('div')].find((d) => d.childElementCount === 0 && d.textContent === 'Today' && d.previousElementSibling?.tagName === 'svg');
  // (the chart's row holds the dashed goal line and a pressable per day, each with its bar)
  const goal = [...document.querySelectorAll('div')].find((d) => getComputedStyle(d).borderTopStyle === 'dashed').parentElement;
  const bars = [...goal.parentElement.children].filter((d) => d !== goal).map((d) => d.firstElementChild);
  return { bar: Math.round(label.parentElement.parentElement.getBoundingClientRect().width), widest: Math.max(...bars.map((d) => Math.round(d.getBoundingClientRect().width))), bars: bars.length };
});
check(tablet?.bars === 7 && tablet.widest <= 36 && tablet.bar <= 448, 'Stride on a tablet: the week’s bars stay slim, the tabs keep a phone’s width (' + JSON.stringify(tablet) + ')');
await open('mint', 'native');
const card = await inCanvas(() => {
  const name = [...document.querySelectorAll('div')].find((d) => d.childElementCount === 0 && d.textContent === 'Everyday');
  let box = name;
  while (box && !/28px/.test(getComputedStyle(box).borderTopLeftRadius)) box = box.parentElement;
  return box && Math.round(box.getBoundingClientRect().width);
});
check(card > 300 && card <= 472, 'Mint on a tablet: the card keeps a card’s shape, in a phone-wide column (' + card + 'px)');

// --- Ledger's drawer, on a phone: a ✕, Escape and a link close it
await p.click('[role="group"][aria-label="Canvas size"] button[aria-label="Phone"]');
await open('ledger', 'react');
const drawer = () => inCanvas(() => Math.round(document.querySelector('aside').getBoundingClientRect().right));
const menu = () => frame().getByRole('button', { name: 'Menu', exact: true }).click();
await menu();
await p.waitForTimeout(500);
const opened = await drawer();
await frame().getByRole('button', { name: 'Close menu' }).click();
await p.waitForTimeout(500);
const closed = await drawer();
await menu();
await p.waitForTimeout(500);
await frame().locator('body').press('Escape');
await p.waitForTimeout(500);
const escaped = await drawer();
await menu();
await p.waitForTimeout(500);
await frame().getByRole('link', { name: 'Cards' }).click();
await p.waitForTimeout(500);
check(opened >= 256 && closed <= 0 && escaped <= 0 && (await drawer()) <= 0, 'Ledger’s drawer: Menu opens it; its ✕, Escape and a picked link close it (' + [opened, closed, escaped] + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
