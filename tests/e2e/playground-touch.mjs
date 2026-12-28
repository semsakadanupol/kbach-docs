// Touch: all 9 examples (three designs in three kinds) on a phone, in real Chromium.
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
  await page.goto(BASE + '/playground?touch=' + id + kind + '#example=' + id + '&mode=' + kind);
  // (until the design is drawn: React and the fonts come from the network, which may never be idle)
  await page.frameLocator('iframe[title="Playground canvas"]').locator('h1, button, input, #root > *').first().waitFor({ state: 'attached', timeout: 60000 });
  const phone = page.locator('[aria-label="Size"] button:text-is("Phone")');
  if ((await phone.getAttribute('aria-pressed')) !== 'true') await phone.click();
  await inCanvas(() => document.fonts.ready.then(() => true), undefined, page);
  await page.waitForTimeout(1500);
}

// --- every example's first screen; none scrolls sideways, on a phone or
// a tablet (a glow or a turning badge past the edge would make it). Three at a time.
const examples = folders.listExamples(fileURLToPath(new URL('../../content/playground/', import.meta.url)));
const size = (page, name) => page.click('[role="group"][aria-label="Size"] button:text-is("' + name + '")');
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

// --- the safe area: a web page with viewport-fit=cover runs under the bars, and gets their room as an app does
await open('atelier', 'html');
check(JSON.stringify(await inCanvas(() => window.__kbSafeArea)) !== '{"top":0,"right":0,"bottom":0,"left":0}' && (await inCanvas(() => parseFloat(getComputedStyle(document.querySelector('footer')).paddingBottom) === window.__kbSafeArea.bottom)), 'a web page with viewport-fit=cover: env(safe-area-inset-*) in its classes is the bars’ room (' + JSON.stringify(await inCanvas(() => window.__kbSafeArea)) + ')');

// --- a React Native app's: the bars' room, and Tempo's player keeps clear of the home bar
await open('tempo', 'native');
const style = (sys) => p.click('[aria-label="Device style"] button:nth-child(' + (sys === 'apple' ? 1 : 2) + ')');
const app = () =>
  inCanvas(() => {
    const button = document.querySelector('[aria-label="Next"]');
    let bar = button;
    while (getComputedStyle(bar).borderTopWidth === '0px') bar = bar.parentElement;
    const song = bar.firstElementChild.getBoundingClientRect();
    // (on a wide screen the volume is at the end, not Next)
    const last = [...bar.children].filter((d) => d.offsetWidth).at(-1).getBoundingClientRect();
    const next = { bottom: button.getBoundingClientRect().bottom, right: last.right };
    // the playlist's card, over the player
    const list = [...document.querySelectorAll('#root div')].find((d) => d.offsetHeight && getComputedStyle(d).borderTopLeftRadius === '16px').getBoundingClientRect();
    return {
      safe: window.__kbSafeArea,
      // under the buttons, beside the player's song and buttons (less its own 16), and over the card
      under: Math.round(innerHeight - next.bottom),
      left: Math.round(song.left) - 16,
      right: Math.round(innerWidth - next.right) - 16,
      top: Math.round(list.top),
    };
  });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
await style('apple');
await p.waitForTimeout(700);
let now = await app();
check(same(now.safe, { top: 47, right: 0, bottom: 34, left: 0 }), 'iPhone: the safe area is the status bar and the home bar (' + JSON.stringify(now.safe) + ')');
check(now.under >= 34 && now.under <= 48 && now.top === 47 + 8, 'iPhone: the player’s buttons are over the home bar, the screen starts under the status bar (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Turn it on its side"]');
await p.waitForTimeout(1000);
now = await app();
check(same(now.safe, { top: 24, right: 0, bottom: 21, left: 48 }), 'iPhone, turned: the camera’s side, a shorter status bar and home bar (' + JSON.stringify(now.safe) + ')');
check(now.left === 48 && now.top === 24 + 8 && now.under >= 21, 'iPhone, turned: the screen and the player keep beside the camera, without a reload (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Turn it upright"]');
await style('android');
await p.click('[aria-label="Android navigation"] button:has-text("3 buttons")');
await p.waitForTimeout(900);
now = await app();
check(same(now.safe, { top: 32, right: 0, bottom: 48, left: 0 }) && now.under >= 48, 'Android, 3 buttons: the buttons’ bar is the bottom inset, and the player is above it (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Turn it on its side"]');
await p.waitForTimeout(1000);
now = await app();
check(same(now.safe, { top: 26, right: 48, bottom: 0, left: 32 }) && now.right === 48 && now.under >= 12, 'Android, 3 buttons, turned: the buttons on the right are the right inset, and with none below the player keeps its own room (' + JSON.stringify(now) + ')');
await p.click('button[aria-label="Turn it upright"]');
await p.click('[aria-label="Android navigation"] button:has-text("Gestures")');

// --- a tablet: Tempo's songs have their Plays, and its library is beside them once it's turned
const sees = (text) => inCanvas((t) => [...document.querySelectorAll('#root *')].some((e) => !e.childElementCount && e.textContent === t && e.checkVisibility()), text);
await p.click('[aria-label="Size"] button:text-is("Tablet")');
await p.waitForTimeout(1500);
check((await sees('Plays')) && !(await sees('Golden Hour')), 'Tempo on a tablet: the Plays column, and the library behind the menu button');
await p.click('button[aria-label="Turn it on its side"]');
await p.waitForTimeout(1000);
check((await sees('Golden Hour')) && (await inCanvas(() => !document.querySelector('[aria-label="Menu"]').checkVisibility())), 'turned: the library is beside the playlist, with no menu button');
await p.click('button[aria-label="Turn it upright"]');

// --- Ledger's drawer, on a phone: a ✕, Escape and a link close it
await p.click('[aria-label="Size"] button:text-is("Phone")');
await open('ledger', 'react');
const drawer = () => inCanvas(() => Math.round(document.querySelector('aside').getBoundingClientRect().right));
const openMenu = () => frame().getByRole('button', { name: 'Menu', exact: true }).click();
await openMenu();
await p.waitForTimeout(500);
const opened = await drawer();
await frame().getByRole('button', { name: 'Close menu' }).click();
await p.waitForTimeout(500);
const closed = await drawer();
await openMenu();
await p.waitForTimeout(500);
await frame().locator('body').press('Escape');
await p.waitForTimeout(500);
const escaped = await drawer();
await openMenu();
await p.waitForTimeout(500);
await frame().getByRole('link', { name: 'Cards' }).click();
await p.waitForTimeout(500);
check(opened >= 256 && closed <= 0 && escaped <= 0 && (await drawer()) <= 0, 'Ledger’s drawer: Menu opens it; its ✕, Escape and a picked link close it (' + [opened, closed, escaped] + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
