// The playground says readers can write their own styles, over the code, and what it says works: in
// real Chromium, an HTML page's style.css is theirs to write in, and a React page's CSS file is added and
// imported exactly as the note says.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { strFromU8, unzipSync } from 'fflate';
import { check, finish, pageErrors } from './check.js';
import { menu, openFile } from './studio.js';

const BASE = process.env.BASE || 'http://localhost:5176';
const NOTE = '[role="note"][aria-label="Your own styles"]';
const b = await chromium.launch();

async function kind(mode, file, page) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errors = pageErrors(p);
  await p.goto(`${BASE}/playground#example=ledger&mode=${mode}`, { waitUntil: 'networkidle' });
  await p.waitForSelector('.cm-content:visible');
  const note = await p.innerText(NOTE);
  check(/You can write your own styles too/.test(note), `${mode}: the note is there at the start (${note.replace(/\s+/g, ' ')})`);
  await p.locator('section[aria-label="Code"]').screenshot({ path: `shots/own-styles-${mode}.png` });
  if (mode === 'native') {
    check(/StyleSheet\.create/.test(note) && /import \{ styles \} from '\.\/styles'/.test(note) && !/styles\.css/.test(note), 'native: it says which file to add and how to import it, not a CSS file');
    await openFile(p, page);
    await p.fill(
      '.cm-editor:visible .cm-content',
      "import { StyleSheet, Text, View } from 'react-native';\n\nconst styles = StyleSheet.create({ mine: { color: 'rgb(1, 2, 3)' } });\n\nexport default function App() {\n  return (\n    <View className=\"p-4\">\n      <Text style={styles.mine} className=\"text-2xl\">sheet</Text>\n      <Text style={{ color: 'rgb(4, 5, 6)' }} className=\"text-2xl\">inline</Text>\n    </View>\n  );\n}\n",
    );
    const canvas = p.frameLocator('iframe[title="Playground canvas"]');
    await canvas.getByText('inline').waitFor({ timeout: 20000 });
    await p.waitForTimeout(800);
    const look = (t) => canvas.getByText(t).evaluate((e) => getComputedStyle(e).color + ' ' + getComputedStyle(e).fontSize);
    const got = [await look('sheet'), await look('inline')];
    check(got[0] === 'rgb(1, 2, 3) 24px' && got[1] === 'rgb(4, 5, 6) 24px', 'native: StyleSheet.create and style work beside className ' + JSON.stringify(got));
  } else {
    const ed = '.cm-editor:visible .cm-content';
    const canvas = p.frameLocator('iframe[title="Playground canvas"]');
    const hello = canvas.getByText('hello');
    const look = () => hello.evaluate((e) => [getComputedStyle(e).color, getComputedStyle(e).paddingTop, getComputedStyle(document.body).paddingTop].join());
    if (mode === 'html') {
      await menu(p, 'blank'); // (a page of their own: an example’s React button opens its React one)
      await p.waitForTimeout(800);
      await openFile(p, 'index.html');
      await p.waitForTimeout(300);
      await p.fill(ed, '<!doctype html>\n<html>\n<head>\n<title>x</title>\n<script src="https://cdn.jsdelivr.net/npm/@kbach/browser"></script>\n</head>\n<body>\n<p class="mine p-4">hello</p>\n</body>\n</html>');
      await hello.waitFor({ timeout: 20000 });
      await p.waitForTimeout(1200);
      check((await look()).endsWith('16px,24px'), 'html: style.css starts as the page’s basics (' + (await look()) + ')');
      await p.click(NOTE + ' button:text-is("style.css")');
      const start = await p.innerText(ed);
      check(/Your own CSS goes here/.test(start) && /padding: 1\.5rem;/.test(start), 'html: the note opens style.css, which says what it’s for');
      await p.click(ed);
      await p.keyboard.press('Control+End');
      await p.keyboard.type('.mine { color: rgb(1, 2, 3);', { delay: 15 });
      const typed = await p.innerText(ed);
      check(/\.mine \{ color: rgb\(1, 2, 3\);/.test(typed), 'html: it can be typed in, the cursor staying where it is');
      await p.fill(ed, 'body { padding: 10px; }\nhtml body { padding: 40px; }\n.mine { color: rgb(1, 2, 3); }\n');
      await p.waitForTimeout(2500);
      check((await look()) === 'rgb(1, 2, 3),16px,40px', 'html: with no link of its own, their CSS works beside Kbach’s classes, the page’s padding theirs too (' + (await look()) + ')');
      await openFile(p, 'index.html');
      await p.waitForTimeout(600);
      check((await p.locator('.cm-editor:visible .cm-lintRange').count()) === 0, 'html: a class style.css defines isn’t called unknown');
      const wait = p.waitForEvent('download');
      await menu(p, 'download');
      const zip = unzipSync(readFileSync(await (await wait).path()));
      const file = (name) => strFromU8(zip[Object.keys(zip).find((k) => k.endsWith('/' + name))]);
      check(file('style.css').includes('.mine {') && file('index.html').match(/style\.css/g).length === 1, 'html: the download has their style.css, linked once');
      await p.click('[role="group"][aria-label="Kind of page"] button:text-is("React")');
      await p.waitForTimeout(500);
      const yes = p.locator('[role="alertdialog"] button:has-text("Switch to")');
      if (await yes.isVisible().catch(() => false)) await yes.click();
      await p.waitForFunction(() => document.querySelector('[role="tab"][aria-selected="true"]')?.dataset.path === 'src/App.jsx', null, { timeout: 15000 });
      await p.waitForTimeout(3500);
      check(/import '\.\/style\.css'/.test(await p.innerText(ed)) && (await look()) === 'rgb(1, 2, 3),16px,40px', 'html: made into React, App imports their style.css and it still works (' + (await look()) + ')');
    } else {
      const code = await p.$$eval(NOTE + ' code', (els) => els.map((e) => e.textContent));
      await menu(p, 'new-file');
      await p.fill('input[aria-label="New file name"]', file);
      await p.keyboard.press('Enter');
      await p.waitForTimeout(400);
      await p.fill(ed, '.mine { color: rgb(1, 2, 3); }');
      await openFile(p, page);
      await p.waitForTimeout(300);
      await p.fill(ed, code.at(-1) + ';\nexport default function App() {\n  return <p className="mine p-4">hello</p>;\n}\n');
      await hello.waitFor({ timeout: 20000 });
      await p.waitForTimeout(800);
      check((await look()).startsWith('rgb(1, 2, 3),16px'), 'react: done as the note says, their CSS works beside Kbach’s classes (' + (await look()) + ')');
    }
  }
  await p.click(NOTE + ' button[aria-label="Close this note"]');
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForSelector('.cm-content:visible');
  check((await p.locator(NOTE).count()) === 0, `${mode}: closed, it stays closed`);
  check(errors.length === 0, `${mode}: no page errors ` + JSON.stringify(errors));
  await p.context().close();
}

await Promise.all([kind('html'), kind('react', 'styles.css', 'App'), kind('native', null, 'App')]);

// on a phone: the note fits, its button is big enough for a finger, and the code keeps its room
const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true })).newPage();
await p.goto(BASE + '/playground', { waitUntil: 'networkidle' });
await p.locator('nav[aria-label="Playground view"] button:has-text("Code")').click();
await p.waitForSelector(NOTE);
const fit = await p.evaluate((s) => {
  const n = document.querySelector(s).getBoundingClientRect();
  const x = document.querySelector(s + ' button[aria-label="Close this note"]').getBoundingClientRect();
  return { inside: n.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth, button: Math.round(x.width), high: Math.round(n.height) };
}, NOTE);
check(fit.inside && fit.button >= 44 && fit.high < 120, 'on a phone 360 wide it fits ' + JSON.stringify(fit));
await p.screenshot({ path: 'shots/own-styles-phone.png' });
await b.close();
finish();
