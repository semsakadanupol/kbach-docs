// The beginner's guide to the playground (PlaygroundGuide.tsx): where it opens from, that every
// button it names is on the screen or in Menu by that name, and that its own buttons do what they say.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { menu, menuEntries } from './studio.js';

const URL = 'http://localhost:5176/playground#example=ledger&mode=';
const GUIDE = 'aside[aria-label="How to use the playground"]';
const b = await chromium.launch();

async function open(mode, options) {
  const p = await (await b.newContext(options)).newPage();
  const errors = pageErrors(p);
  await p.goto(URL + mode, { waitUntil: 'networkidle' });
  return { p, errors, does: (name) => p.click(GUIDE + ' button:text-is("' + name + '")') };
}

/** What the guide names in bold, found on the screen or in Menu. */
async function named(p, say, extra = []) {
  const names = [...new Set(await p.$$eval(GUIDE + ' b', (els) => els.map((e) => e.textContent)))].filter((n) => !/^A /.test(n));
  const inMenu = (await menuEntries(p)).map((i) => i.text).join('\n');
  const shown = await p.$$eval('button', (els) => els.filter((e) => !e.closest('aside')).flatMap((e) => [e.textContent.trim(), e.getAttribute('aria-label') ?? '']));
  const missing = names.filter((n) => !shown.some((s) => s === n || s.startsWith(n)) && !inMenu.includes(n) && !extra.includes(n));
  check(names.length >= 10 && missing.length === 0, say + 'every button it names is there, by that name ' + JSON.stringify({ names, missing }));
}

async function desktop(mode) {
  const say = mode + ': ';
  const { p, errors, does } = await open(mode, { viewport: { width: 1440, height: 900 } });
  await p.click('header button:text-is("Guide")');
  await p.waitForSelector(GUIDE);
  const text = (await p.innerText(GUIDE)).replace(/\s+/g, ' ');
  check(text.includes('Change the code') && text.includes(mode === 'html' ? 'index.html' : 'App.jsx') && (mode === 'native') === !text.includes('drag the window'), say + 'Guide in the header opens it, for this kind of page');
  // (Show in code is in Inspect, which takes the guide's place)
  await named(p, say, ['Show in code']);
  await p.screenshot({ path: 'shots/guide-' + mode + '.png' });
  await does('Go to the code');
  await p.waitForFunction(() => document.activeElement?.closest('.cm-editor'));
  await does('Show all files');
  check(await p.isVisible('nav[aria-label="Explorer"]'), say + 'Show all files');
  await does('See the designs');
  await p.waitForSelector('[role="dialog"]');
  await p.keyboard.press('Escape');
  await p.waitForSelector('[role="dialog"]', { state: 'detached' });
  await does('Write your own styles');
  check(await p.isVisible('aside[aria-label="How to write your own styles"]'), say + 'the other tab');
  await p.click('[role="tablist"][aria-label="Guide"] [role="tab"]:text-is("The playground")');
  await does('Start Inspect');
  check((await p.locator(GUIDE).count()) === 0 && (await p.isVisible('aside[aria-label="Inspect"]')), say + 'Start Inspect starts it, in the guide’s place');
  await menu(p, 'guide');
  await p.waitForSelector(GUIDE);
  check((await p.locator('aside[aria-label="Inspect"]').count()) === 0, say + 'and Menu brings the guide back');
  await p.click('header button:text-is("Guide")');
  await p.waitForSelector(GUIDE, { state: 'detached' });
  check(errors.length === 0, say + 'no page errors ' + JSON.stringify(errors));
}

async function phone() {
  const { p, errors, does } = await open('html', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  await p.tap('nav[aria-label="Playground view"] button:has-text("Code")');
  await p.tap('[role="note"] button:text-is("Beginner guide")');
  await p.waitForSelector(GUIDE);
  const text = (await p.innerText(GUIDE)).replace(/\s+/g, ' ');
  check(text.includes('Three buttons at the bottom') && !/Ctrl|Click|Point at/.test(text), 'phone: it speaks of a phone’s buttons, and of no keyboard or mouse');
  const fit = await p.$eval(GUIDE, (g) => ({ wide: [...g.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > g.getBoundingClientRect().right + 1).length, small: [...g.querySelectorAll('button')].filter((e) => e.offsetHeight < 44).map((e) => e.textContent) }));
  check(fit.wide === 0 && fit.small.length === 0, 'phone: it fits, its buttons big enough for a finger ' + JSON.stringify(fit));
  await named(p, 'phone: ', ['Show in code']);
  await p.screenshot({ path: 'shots/guide-phone.png' });
  const code = '.cm-editor:visible .cm-content';
  await p.tap('[role="tablist"][aria-label="Files"] [role="tab"]:has-text("script.js")');
  const before = await p.innerText(code);
  await p.locator(code + ' .cm-line').first().click();
  await p.keyboard.type('zz');
  const typed = await p.innerText(code);
  await p.tap('[aria-label="Keys"] button[aria-label="Undo"]');
  await p.waitForFunction(([s, t]) => document.querySelector(s)?.innerText !== t, [code.replace(':visible', ''), typed]);
  check(typed !== before && !(await p.innerText(code)).includes('zz'), 'phone: Undo, in the row of keys, takes it back');
  await does('Start Inspect');
  await p.waitForSelector('aside[aria-label="Inspect"]');
  await p.tap('nav[aria-label="Playground view"] button:has-text("Code")');
  await menu(p, 'guide');
  await p.waitForSelector(GUIDE);
  check(errors.length === 0, 'phone: no page errors ' + JSON.stringify(errors));
}

await Promise.all([desktop('html'), desktop('react'), desktop('native'), phone()].map((t) => t.catch((e) => check(false, String(e).slice(0, 400)))));
await b.close();
finish();
