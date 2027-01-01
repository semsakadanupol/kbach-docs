// The beginner's guide to their own styles (StyleGuide.tsx), followed in real Chromium beside the code:
// every button is found by the name the guide gives it, and what's written is what its Copy buttons
// copy. If a name in the playground changes, this says so.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { strFromU8, unzipSync } from 'fflate';
import { check, finish, pageErrors } from './check.js';

const BASE = process.env.BASE || 'http://localhost:5176';
const GUIDE = 'aside[aria-label="How to write your own styles"]';
const ed = '.cm-editor:visible .cm-content';
const b = await chromium.launch();

async function open(hash = '', size = { viewport: { width: 1440, height: 900 } }) {
  const ctx = await b.newContext(size);
  const p = await ctx.newPage();
  // (each page keeps its own copy: the pages run at once, and the clipboard is one for all)
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => void (window.__copied = t) } });
  });
  const errors = pageErrors(p);
  await p.goto(BASE + '/playground' + hash, { waitUntil: 'networkidle' });
  const pick = async (label) => {
    await p.click('button:text-is("Menu")');
    await p.locator('[role="dialog"][aria-label="Menu"] [role="option"]', { hasText: label }).first().click();
    await p.waitForSelector('[role="dialog"][aria-label="Menu"]', { state: 'detached' });
  };
  const guide = p.locator(GUIDE);
  const copy = async (where) => {
    await guide.locator(where + ' button[aria-label^="Cop"]').click();
    return p.evaluate(() => window.__copied);
  };
  const step = (n) => copy(`[data-step="${n}"]`);
  const says = async (text) => check((await guide.innerText()).replace(/\s+/g, ' ').includes(text), 'the guide says: ' + text);
  const tab = (name) => p.locator('[role="tablist"][aria-label="Files"] [role="tab"]', { hasText: name }).click();
  const active = () => p.$eval('[role="tablist"][aria-label="Files"] [aria-selected="true"]', (e) => e.dataset.path);
  const line = p.frameLocator('iframe[title="Playground canvas"]').getByText('Closed on Monday.');
  const css = (...props) => line.evaluate((e, ks) => ks.map((k) => getComputedStyle(e)[k]).join(), props);
  /** Waits for a style to be what it should: the result takes a moment after the code. */
  const looks = async (what, props, want) => {
    let got = '';
    for (let i = 0; i < 60 && got !== want; i++) {
      got = await css(...props).catch(() => '');
      if (got !== want) await p.waitForTimeout(250);
    }
    check(got === want, what + ' ' + got);
  };
  return { ctx, p, errors, pick, guide, copy, step, says, tab, active, line, looks };
}

/** Step 1 of React and React Native: Menu, New file, the name as the guide gives it, Enter. */
async function newFile(t, name, path) {
  await t.says(`Open Menu and choose New file. Type ${name} and press Enter.`);
  await t.pick('New file');
  await t.p.fill('input[aria-label="New file name"]', name);
  await t.p.keyboard.press('Enter');
  await t.p.waitForTimeout(400);
  check((await t.active()) === path, name + ' is made next to App and opens: ' + (await t.active()));
  check(await t.guide.isVisible(), 'the guide stays open while they do it');
}

async function native() {
  const t = await open('#example=ledger&mode=native');
  const { p, guide } = t;
  await p.waitForSelector('.cm-content:visible');
  await p.click('[role="note"] button:text-is("Beginner guide")');
  await p.click('aside[aria-label="How to use the playground"] [role="tab"]:text-is("Your own styles")');
  await guide.waitFor();
  check(t.ctx.pages().length === 1, 'the line over the code opens the guide here, not in a new tab');
  await p.screenshot({ path: 'shots/style-guide-native.png' });
  await newFile(t, 'styles.js', 'styles.js');
  await p.fill(ed, await t.step(2));
  await guide.locator('button:text-is("Open App.jsx")').click();
  check((await t.active()) === 'App.jsx', 'its button opens App.jsx');
  const app = await t.step(4);
  check(app.includes(await t.step(3)), 'React Native: step 4 has the import of step 3');
  await p.fill(ed, app);
  await t.looks('React Native: the file, its import and className work together', ['borderTopStyle', 'borderTopWidth', 'borderTopColor', 'paddingLeft'], 'dashed,2px,rgb(255, 165, 0),16px');
  await guide.locator('button:text-is("Open styles.js")').click();
  await p.fill(ed, await t.copy('[data-more="more"]'));
  await t.tab('App.jsx');
  await t.says('style={[styles.note, styles.title]}');
  await p.fill(ed, app.replace('{styles.note}', '{[styles.note, styles.title]}'));
  await t.looks('React Native: two styles on one element', ['borderTopStyle', 'letterSpacing'], 'dashed,4px');
  // Inspect takes its place, and the guide takes Inspect's
  await p.click('section[aria-label="Result"] button:text-is("Inspect")');
  check((await p.locator(GUIDE).count()) === 0 && (await p.locator('aside[aria-label="Inspect"]').isVisible()), 'Inspect takes the guide’s place');
  await t.pick('How to write your own styles');
  await guide.waitFor();
  check((await p.locator('aside[aria-label="Inspect"]').count()) === 0, 'and the guide takes Inspect’s');
  await p.keyboard.press('Escape');
  await p.waitForSelector(GUIDE, { state: 'detached' });
  check(true, 'Esc closes it');
  check(t.errors.length === 0, 'React Native: no page errors ' + JSON.stringify(t.errors));
}

/** With TypeScript on, and the file made by the guide's button. */
async function nativeTs() {
  const t = await open('#example=ledger&mode=native');
  const { p, guide } = t;
  await p.waitForSelector('.cm-content:visible');
  await p.click('[role="group"][aria-label="Script language"] button:text-is("TSX")');
  await t.pick('How to write your own styles');
  await t.says('Type styles.ts and press Enter.');
  await guide.locator('button:text-is("Or make styles.ts for me")').click();
  await p.waitForTimeout(400);
  check((await t.active()) === 'styles.ts', 'TypeScript: its button makes styles.ts');
  await p.fill(ed, await t.step(2));
  await guide.locator('button:text-is("Open App.tsx")').click();
  await p.fill(ed, await t.step(4));
  await t.looks('TypeScript: it works the same', ['borderTopStyle', 'paddingLeft'], 'dashed,16px');
  check(t.errors.length === 0, 'TypeScript: no page errors ' + JSON.stringify(t.errors));
}

async function react() {
  const t = await open('#example=ledger&mode=react');
  const { p } = t;
  await p.waitForSelector('.cm-content:visible');
  await t.pick('How to write your own styles');
  await t.guide.waitFor();
  await newFile(t, 'styles.css', 'src/styles.css');
  await p.fill(ed, await t.step(2));
  await t.tab('App.jsx');
  const app = await t.step(4);
  check(app.includes(await t.step(3)), 'React: step 4 has the import of step 3');
  await p.fill(ed, app);
  await t.looks('React: the file, its import and className work together', ['backgroundColor', 'borderTopStyle', 'paddingLeft'], 'rgb(255, 255, 224),dashed,16px');
  check(t.errors.length === 0, 'React: no page errors ' + JSON.stringify(t.errors));
}

async function html() {
  const t = await open();
  const { p } = t;
  await p.waitForSelector('.cm-content:visible');
  await t.pick('Start with a blank page');
  await p.frameLocator('iframe[title="Playground canvas"]').getByText('Write something here').waitFor({ timeout: 15000 });
  await t.pick('How to write your own styles');
  await t.guide.waitFor();
  await t.says('Open Menu and choose Write your own CSS.');
  await t.pick('Write your own CSS');
  await p.waitForTimeout(300);
  const mine = '\n' + (await t.step(2)) + '\n\n' + (await t.copy('[data-more="more"]')) + '\n';
  await p.click(ed);
  await p.keyboard.press('Control+End');
  await p.keyboard.insertText(mine);
  await t.guide.locator('button:text-is("Open index.html")').click();
  const tag = await t.step(4);
  await p.locator(ed + ' .cm-line', { hasText: '</main>' }).click();
  await p.keyboard.press('Home');
  await p.keyboard.insertText(tag + '\n');
  await t.line.waitFor({ timeout: 15000 });
  await t.looks('HTML: style.css works with no link to add', ['backgroundColor', 'borderTopStyle', 'paddingLeft'], 'rgb(255, 255, 224),dashed,16px');
  await t.line.hover();
  await t.looks('HTML: under the mouse', ['backgroundColor'], 'rgb(255, 165, 0)');
  await t.pick('Show it in dark mode');
  await p.mouse.move(5, 5);
  await t.looks('HTML: in dark mode', ['backgroundColor'], 'rgb(61, 47, 0)');
  // the link the guide gives for a page of your own is the one a download has
  const link = await t.step(3);
  const wait = p.waitForEvent('download');
  await t.pick('Download the project');
  const zip = unzipSync(readFileSync(await (await wait).path()));
  check(strFromU8(zip[Object.keys(zip).find((k) => k.endsWith('/index.html'))]).includes(link), 'HTML: a download links it with the line the guide shows: ' + link);
  check(t.errors.length === 0, 'HTML: no page errors ' + JSON.stringify(t.errors));
}

async function small() {
  // the narrowest window with the guide beside the result: the result's bar still fits
  const t = await open('#example=ledger&mode=native', { viewport: { width: 1180, height: 800 } });
  await t.pick('How to write your own styles');
  await t.guide.waitFor();
  const over = await t.p.$eval('[role="group"][aria-label="Size"]', (e) => e.parentElement.scrollWidth - e.parentElement.clientWidth);
  check(over <= 0, '1180 wide: the bar over the result fits beside the guide (' + over + ')');
  await t.ctx.close();
  for (const [name, viewport] of Object.entries({ phone: { width: 360, height: 740 }, tablet: { width: 820, height: 1100 } })) {
    const t = await open('#example=ledger&mode=native', { viewport, isMobile: true, hasTouch: true });
    const { p, guide } = t;
    await t.pick('How to write your own styles');
    await guide.waitFor();
    await p.waitForSelector('.cm-content:visible');
    const fit = await p.evaluate((s) => {
      const g = document.querySelector(s);
      const wide = [...g.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > g.getBoundingClientRect().right + 1).length;
      return { page: document.documentElement.scrollWidth <= innerWidth, wide, code: Math.round(Math.max(...[...document.querySelectorAll('.cm-editor')].map((e) => e.getBoundingClientRect().height))), guide: Math.round(g.getBoundingClientRect().height), close: g.querySelector('[aria-label="Close the guide"]').offsetWidth };
    }, GUIDE);
    check(fit.page && fit.wide === 0 && fit.code > 90 && fit.guide > 200 && fit.close >= 44, `${name}: the guide fits, with the code in view over it ` + JSON.stringify(fit));
    await p.screenshot({ path: `shots/style-guide-${name}.png` });
    await p.click('[aria-label="Close the guide"]');
    await p.waitForSelector(GUIDE, { state: 'detached' });
    await t.ctx.close();
  }
}

await Promise.all([html(), native()]);
await Promise.all([react(), nativeTs(), small()]);
await b.close();
finish();
