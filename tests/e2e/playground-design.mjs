// The Inspect panel in real Chromium: pick an element in the result, add and remove its classes, and
// it lands in the code and the result at once, without running the page again: HTML (index.html),
// React and React Native (a className in App.jsx or a component's file). Undo.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { INSPECT } from './studio.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
const errors = pageErrors(p);
const canvas = () => p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
// the files as saved (CodeMirror draws only the lines in view, and an HTML page's <head> now holds its
// config: the line being edited can be out of view), the reader's files (components) too, else what's drawn
const codeHas = (text) =>
  p.evaluate((t) => [localStorage.getItem('kbach-playground-code'), localStorage.getItem('kbach-playground-script'), localStorage.getItem('kbach-playground-files'), ...[...document.querySelectorAll('.cm-content')].map((e) => e.textContent)].some((c) => c?.includes(t)), text);
/** Inspect on, then point at the element and click it (frame element boxes are page coordinates already). */
const pick = async (selector) => {
  if ((await p.getAttribute(INSPECT, 'aria-pressed')) !== 'true') {
    await p.click(INSPECT);
    await p.waitForTimeout(700); // (the panel takes room: the frame is scaled again, in half a second)
  }
  for (let i = 0; i < 50 && !(await canvas().evaluate(() => document.documentElement.style.cursor === 'crosshair')); i++) await p.waitForTimeout(20);
  const target = await canvas().$(selector);
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await p.mouse.move(x, y);
  await p.waitForTimeout(200);
  await p.mouse.click(x, y);
  await p.waitForSelector('aside[aria-label="Inspect"]');
  await p.waitForTimeout(300);
};
const PANEL = 'aside[aria-label="Inspect"]';
const ADD = PANEL + ' input[aria-label="Add a class to this element in the code"]';
const add = async (cls) => {
  await p.click(ADD); // (the mouse too: off the element, whose hover classes would show)
  await p.fill(ADD, cls);
  await p.press(ADD, 'Enter');
  await p.waitForTimeout(900);
};
const remove = async (cls) => {
  await p.click(`${PANEL} button[aria-label="Remove ${cls} from the code"]`);
  await p.waitForTimeout(900);
};
// (Playwright selectors: :has-text too)
const style = (selector, prop) => canvas().locator(selector).first().evaluate((el, pr) => getComputedStyle(el)[pr], prop);

// --- HTML: Atelier's Start a project link, in index.html
const TICKETS = 'header a[href="#contact"]:has-text("Start a project")';
await p.goto(BASE + '/playground?design=1#example=atelier', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await pick(TICKETS);
// (a mark on the running page: gone if the page is run again)
const mark = () => canvas().evaluate(() => void (window.kbSame = true));
const same = () => canvas().evaluate(() => window.kbSame === true);
await mark();
check((await p.locator(PANEL + ' [role="tab"]').count()) === 0 && /rounded-full[\s\S]*border-ink/.test(await p.locator(PANEL).innerText()), 'the panel shows the classes the element has, with no tabs');
await add('bg-rose-6');
check((await codeHas('bg-rose-6')) && (await style(TICKETS, 'backgroundColor')) === 'rgb(244, 63, 94)', 'a class added there is in the code and the result');
check(await same(), 'and the page isn’t run again for it');
await add('hover:bg-rose-7');
check(await codeHas('hover:bg-rose-7'), 'one with a variant too: hover:bg-rose-7');
await remove('bg-rose-6');
check(!(await codeHas(' bg-rose-6')) && (await codeHas('hover:bg-rose-7')) && (await style(TICKETS, 'backgroundColor')) !== 'rgb(244, 63, 94)', 'its × takes that class alone out of the code and the result');
const size = await style(TICKETS, 'letterSpacing');
await add('tracking-[3px]');
const bigger = await style(TICKETS, 'letterSpacing');
await p.click(PANEL + ' button:has-text("Undo")');
await p.waitForTimeout(500);
check(bigger === '3px' && (await style(TICKETS, 'letterSpacing')) === size && (await same()), 'Undo takes the last one back (' + size + ' → ' + bigger + ')');

// --- React: Ledger's Upgrade button (a static className in components/Sidebar.jsx, not App.jsx) and a
// payment's status, built with clsx() (read-only)
await p.goto('about:blank');
// (wide, so the sidebar the button is in isn't a closed drawer, and tall, for the payments)
await p.setViewportSize({ width: 2700, height: 1500 });
await p.goto(BASE + '/playground?design=2#example=ledger', { waitUntil: 'networkidle' });
await p.waitForTimeout(3000);
// (its “fresh start” message is over the button)
await p.click('button[aria-label="Close the message"]');
const UPGRADE = 'button:has-text("Upgrade")';
await pick(UPGRADE);
check(await p.isVisible(ADD), 'React: a className written once in a component’s file can be changed');
await mark();
await remove('bg-brand');
await add('bg-sky-7');
const sidebar = await p.evaluate(() => JSON.parse(localStorage.getItem('kbach-playground-files') ?? '{}')['src/components/Sidebar.jsx'] ?? '');
check(sidebar.includes('bg-sky-7') && !sidebar.includes('rounded-xl bg-brand py-2') && (await style(UPGRADE, 'backgroundColor')) === 'rgb(2, 132, 199)', 'React: the color goes into src/components/Sidebar.jsx and React shows it');
check(await same(), 'React: without running the app again');
await p.click('aside[aria-label="Inspect"] button:text-is("Done")');
await pick('td span:text-is("paid")');
check((await p.locator(ADD).count()) === 0 && /can’t be changed from here/.test(await p.locator(PANEL).innerText()), 'React: classes built with clsx() are read-only, with the reason shown');

// --- React Native: Atelier's "Start a project", whose classes are written in two places: it's
// told apart by its text. Its classes are styles by then, and still change without a new run.
await p.goto('about:blank');
await p.setViewportSize({ width: 1600, height: 1000 });
await p.goto(BASE + '/playground?design=3#example=atelier&mode=native', { waitUntil: 'networkidle' });
await p.waitForSelector('iframe[title="Playground canvas"]');
for (let i = 0; i < 100 && !(await canvas()?.locator('text=Start a project').first().isVisible().catch(() => false)); i++) await p.waitForTimeout(100);
await p.waitForTimeout(1500);
const START = '[data-kbclass]:text-is("Start a project")';
const OTHER = '[data-kbclass]:text-is("Your name")';
await pick(START);
await mark();
const was = await style(START, 'fontSize');
check(await p.isVisible(ADD), 'React Native: classes written in several places are matched by the text');
await add('text-base');
const now = await style(START, 'fontSize');
check(was === '14px' && now === '16px' && (await style(OTHER, 'fontSize')) === '14px' && (await same()), 'React Native: that text alone grows, and the app keeps running (' + was + ' → ' + now + ')');
check(await codeHas('leading-5 text-ink text-base'), 'and its className in components/SiteHeader.jsx has it');
await p.click('aside[aria-label="Inspect"] button:has-text("Undo")');
await p.waitForTimeout(700);
check((await style(START, 'fontSize')) === '14px' && (await p.$('[aria-label="(edited)"]')) === null, 'Undo takes it back, in the code too (nothing is edited any more)');

// --- classes written in a group: listed as the classes they are, changed in the code, the group kept
const files = () => p.evaluate(() => localStorage.getItem('kbach-playground-files') ?? '');
for (const [mode, target, part, gone, group] of [
  ['react', 'header a:has-text("Start a project")', 'hover:bg-ink', 'hover:bg-ink', 'hover:(text-bone)'],
  ['native', '[data-kbclass*="text-8xl"]', 'sm:tracking-[-2.4px]', 'sm:text-8xl', 'sm:(leading-[91px] tracking-[-2.4px])'],
]) {
  await p.goto('about:blank');
  await p.goto(`${BASE}/playground?group=${mode}#example=atelier&mode=${mode}`, { waitUntil: 'networkidle' });
  for (let i = 0; i < 100 && !(await canvas()?.locator(target).first().isVisible().catch(() => false)); i++) await p.waitForTimeout(100);
  await p.waitForTimeout(1500);
  await pick(target);
  const listed = await p.$$eval(PANEL + ' li', (els) => els.map((e) => e.textContent));
  check(listed.includes(part) && !listed.some((c) => /[()]$|:\(/.test(c)), mode + ': a group’s classes are listed one by one (' + listed.join(' ') + ')');
  check((await p.isVisible(ADD)) && (await p.isEnabled(PANEL + ' button:has-text("Show in code")')), mode + ': and can be changed');
  await remove(gone);
  await add('opacity-50');
  check((await files()).includes(group) && (await files()).includes('opacity-50'), mode + ': one removed and one added, the group is still a group in the code');
  await p.click(PANEL + ' button:has-text("Undo")');
  await p.waitForTimeout(500);
  await p.click(PANEL + ' button:has-text("Undo")');
  await p.waitForTimeout(700);
  check((await p.$('[aria-label="(edited)"]')) === null, mode + ': Undo twice, and the code is as it was');
}

// a class with a long line of CSS, opened: the panel keeps its width, and all of it can be read. Beside the
// result, in the code's place, and on a phone
for (const width of [1440, 1000, 360]) {
  await p.setViewportSize({ width, height: 900 });
  await p.goto('about:blank');
  await p.goto(BASE + '/playground#example=atelier&mode=native', { waitUntil: 'networkidle' });
  for (let i = 0; i < 100 && !(await canvas()?.locator('.bg-bone, [data-kbclass*="bg-bone"]').first().isVisible().catch(() => false)); i++) await p.waitForTimeout(100);
  await p.waitForTimeout(1000);
  await p.locator('button:text-is("Inspect"):visible').first().click();
  await p.waitForTimeout(400);
  const frame = await p.locator('iframe[title="Playground canvas"]').boundingBox();
  await p.mouse.click(frame.x + frame.width / 2, frame.y + Math.min(frame.height, 300) / 2);
  await p.waitForSelector(PANEL + ' li');
  // (bg-bone's CSS is one long line)
  await p.locator(PANEL + ' nav button:text-is("View.bg-bone")').click();
  await p.waitForSelector(PANEL + ' li button:text-is("bg-bone")');
  const shut = p.locator(PANEL + ' li button[aria-expanded="false"]');
  while (await shut.count()) await shut.first().click();
  await p.waitForTimeout(200);
  const cut = await p.$eval(PANEL, (a) => {
    const room = a.parentElement.getBoundingClientRect();
    const end = Math.min(room.right, innerWidth) + 1;
    return { panel: Math.round(a.getBoundingClientRect().right - end), out: [...a.querySelectorAll('*')].filter((e) => !e.closest('[role="tree"][aria-label="Elements"]') && e.getBoundingClientRect().right > end).length, scroll: [...a.querySelectorAll('pre')].filter((e) => e.scrollWidth > e.clientWidth).length };
  });
  check(cut.panel <= 0 && cut.out === 0 && cut.scroll === 0, width + ' wide: with every class open, nothing in the panel is cut off ' + JSON.stringify(cut));
  await p.screenshot({ path: 'shots/inspect-css-' + width + '.png' });
}

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
