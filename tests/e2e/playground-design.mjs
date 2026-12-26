// The Inspector's Design tab in real Chromium: pick an element in the preview, change its look with
// the controls, and the class lands in the code and the preview, in HTML mode (index.html) and
// React mode (a className in App.jsx or a component's file). The class logic itself is tests/design.mjs.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';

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
  if ((await p.getAttribute('button[aria-label="Inspect"]', 'aria-pressed')) !== 'true') await p.click('button[aria-label="Inspect"]');
  for (let i = 0; i < 50 && !(await canvas().evaluate(() => document.documentElement.style.cursor === 'crosshair')); i++) await p.waitForTimeout(20);
  const box = await (await canvas().$(selector)).boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await p.mouse.move(x, y);
  await p.waitForTimeout(200);
  await p.mouse.click(x, y);
  await p.waitForSelector('aside[aria-label="Inspector"]');
  await p.waitForTimeout(300);
};
// (Playwright selectors: :has-text too)
const style = (selector, prop) => canvas().locator(selector).first().evaluate((el, pr) => getComputedStyle(el)[pr], prop);
const classesOf = (selector) => canvas().locator(selector).first().evaluate((el) => el.className.split(/\s+/));

// --- HTML: Lumen's Get tickets link, in index.html
const TICKETS = 'header a[href="#tickets"]:has-text("Get tickets")';
await p.goto(BASE + '/playground?design=1#example=lumen', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
await pick(TICKETS);
check((await p.$eval('[aria-label="Inspector view"] [aria-selected="true"]', (e) => e.textContent)) === 'Design', 'the Inspector opens on Design');
check((await p.$eval('[aria-label="Inspector"] code', (e) => e.textContent).catch(() => '')) !== '', 'the Design tab shows the element’s classes');
await p.click('[aria-label="Background color family"] button[title="rose"]');
await p.click('[aria-label="rose shades"] button[title="bg-rose-6"]');
await p.waitForTimeout(900);
check((await codeHas('bg-rose-6')) && !(await classesOf(TICKETS)).includes('bg-ink') && (await style(TICKETS, 'backgroundColor')) === 'rgb(244, 63, 94)', 'a background swatch replaces bg-ink with bg-rose-6, in the code and the preview');
await p.click('[aria-label="When it applies"] button:has-text("Hover")');
await p.click('[aria-label="rose shades"] button[title="bg-rose-7"]');
await p.waitForTimeout(700);
check((await codeHas('hover:bg-rose-7')) && !(await codeHas('hover:bg-volt')), 'on Hover it writes hover:bg-rose-7 in place of hover:bg-volt');
await p.click('[aria-label="When it applies"] button:has-text("Always")');
await p.selectOption('select[aria-label="Padding x"]', 'px-8');
await p.selectOption('select[aria-label="Corners"]', 'rounded-lg');
await p.waitForTimeout(800);
const radius = await style(TICKETS, 'borderRadius');
check((await codeHas('px-8')) && (await codeHas('rounded-lg')) && radius === '8px', 'padding and corners from their pickers: px-8 rounded-lg (radius ' + radius + ')');
await p.selectOption('select[aria-label="Padding x"]', '');
await p.waitForTimeout(700);
check(!(await codeHas(' px-8')), '— none in a picker takes its class out of the code');

// --- React: Flow's Share button (a static className in components/Toolbar.jsx, not App.jsx) and a
// label filter built with clsx() (read-only)
await p.goto('about:blank');
await p.goto(BASE + '/playground?design=2#example=flow', { waitUntil: 'networkidle' });
await p.waitForTimeout(3000);
const SHARE = 'button:has-text("Share")';
await pick(SHARE);
check(await p.$eval('aside[aria-label="Inspector"] fieldset', (f) => !f.disabled), 'React: a className written once in a component’s file can be changed');
await p.click('[aria-label="Background color family"] button[title="sky"]');
await p.click('[aria-label="sky shades"] button[title="bg-sky-7"]');
await p.waitForTimeout(2500);
const toolbar = await p.evaluate(() => JSON.parse(localStorage.getItem('kbach-playground-files') ?? '{}')['src/components/Toolbar.jsx'] ?? '');
check(toolbar.includes('bg-sky-7') && !toolbar.includes('rounded-xl bg-ink px-4') && (await style(SHARE, 'backgroundColor')) === 'rgb(2, 132, 199)', 'React: the swatch writes bg-sky-7 into src/components/Toolbar.jsx and React shows it');
await p.click('aside[aria-label="Inspector"] button[aria-label="Close the inspector"]');
await pick('button[aria-pressed]');
check(await p.$eval('aside[aria-label="Inspector"] fieldset', (f) => f.disabled), 'React: classes built with clsx() are read-only, with the reason shown');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
