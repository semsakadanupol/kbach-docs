// The error screen over the result, as a React project's dev server has it: what went wrong, in
// which file and on which line, the code around it, the components and the calls it came through; a
// click goes to the code; it closes by itself once the code runs. In React, React Native and HTML,
// and in Chromium, Firefox and WebKit, which each write an error's stack their own way.
import { chromium, firefox, webkit } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { activeTabPath, openFile as show } from './studio.js';

const BASE = 'http://localhost:5176';
const editor = '.cm-editor:visible .cm-content';
const screen = 'section[aria-label="Error"]';

/** Opens a file, and waits until its editor is the one shown. */
async function openFile(p, name) {
  await show(p, name);
  for (let i = 0; i < 50 && !(await activeTabPath(p)).endsWith(name); i++) await p.waitForTimeout(100);
  await p.waitForTimeout(200);
}

async function open(b, hash) {
  const ctx = await b.newContext({ viewport: { width: 1500, height: 950 } });
  const p = await ctx.newPage();
  // (a script that doesn't parse is the canvas's error too, with no stack to say so)
  const all = pageErrors(p);
  p.errors = () => all.filter((m) => !/Unexpected token|Failed to resolve module/.test(m));
  await p.goto(BASE + '/playground?errors#example=' + hash);
  await p.waitForSelector(editor);
  const canvas = p.frameLocator('iframe[title="Playground canvas"]');
  await canvas.getByText(/Good morning/).first().waitFor({ timeout: 40000 });
  return { p, canvas, close: () => ctx.close() };
}
/** What the screen says, once it says `title`. */
async function says(p, title) {
  await p.locator(screen).getByRole('alert').filter({ hasText: title }).waitFor({ timeout: 20000 }).catch(() => {});
  return p.evaluate((sel) => {
    const s = document.querySelector(sel);
    if (!s) return { title: null };
    const rows = (heading) => {
      const h = [...s.querySelectorAll('h3')].find((x) => x.textContent === heading);
      return h ? [...h.parentElement.querySelectorAll('li')].map((li) => [...li.firstElementChild.children].map((c) => c.textContent).join(' ')) : [];
    };
    return {
      kind: s.querySelector('p').textContent,
      title: s.querySelector('h2').textContent,
      place: s.querySelector('button[title="Open it in the code"] span')?.textContent ?? null,
      line: s.querySelector('[data-at]')?.textContent ?? null,
      mark: s.querySelector('mark')?.textContent ?? null,
      components: rows('In these components'),
      calls: rows('How it got there'),
      text: s.textContent,
    };
  }, screen);
}
const gone = (p) => p.waitForSelector(screen, { state: 'detached', timeout: 20000 }).then(() => true, () => false);
const OK_APP = 'export default function App() {\n  return <p id="fine">Fine</p>;\n}\n';

/** One of each kind of mistake in a React page. */
async function react(b) {
  const { p, canvas, close } = await open(b, 'ledger&mode=react');
  await openFile(p, 'src/App.jsx');
  check((await p.locator(screen).count()) === 0, 'an example has no error screen');

  // thrown while drawing, inside a component
  await p.fill(editor, 'function Card() {\n  const user = undefined;\n  return <b>{user.name}</b>;\n}\n\nexport default function App() {\n  return (\n    <main>\n      <Card />\n    </main>\n  );\n}\n');
  let s = await says(p, /reading 'name'/);
  check(s.title === "TypeError: Cannot read properties of undefined (reading 'name')" && s.kind === 'The code stopped with an error', 'React: the error, as the browser words it: ' + s.title);
  check(s.place === 'src/App.jsx:3' && /<b>\{user\.name\}<\/b>/.test(s.line ?? '') && s.mark === 'name', 'its file and line, the code, the name marked ' + JSON.stringify([s.place, s.line, s.mark]));
  check(s.components.length === 2 && /^<Card> App\.jsx/.test(s.components[0]) && /^<App> App\.jsx/.test(s.components[1]), 'the components it was in, innermost first ' + JSON.stringify(s.components));
  check(/What’s before the dot is empty/.test(s.text), 'and what to do about it');
  await p.click('button[aria-label="Close the error"]');
  await p.click('section[aria-label="Code"] button:text-is("Stopped with an error")');
  check((await p.locator(screen).count()) === 1, 'the line under the code says it stopped, and brings the closed screen back');
  await p.locator(screen).locator('button[title="Open it in the code"]').first().click();
  await p.waitForTimeout(400);
  check((await p.evaluate(() => getSelection().toString())).includes('user.name'), 'a click on the file goes to the line');
  // still wrong after the next run: the screen stays up, it doesn't blink
  await p.evaluate((sel) => {
    window.__blinks = 0;
    new MutationObserver(() => !document.querySelector(sel) && window.__blinks++).observe(document.body, { childList: true, subtree: true });
  }, screen);
  await p.keyboard.press('Control+End');
  await p.keyboard.type('// more');
  await p.waitForTimeout(2500);
  check((await p.evaluate(() => window.__blinks)) === 0 && (await p.locator(screen).count()) === 1, 'typing with the mistake still there: the screen stays, without a blink');
  await p.fill(editor, OK_APP);
  check((await gone(p)) && (await canvas.locator('#fine').isVisible()), 'once it’s fixed the screen closes by itself');

  // React's own errors are whole sentences (its development build), with a hint
  await p.fill(editor, 'export default function App() {\n  return <p>{{ a: 1 }}</p>;\n}\n');
  s = await says(p, /not valid as a React child/);
  check(/Objects are not valid as a React child \(found: object with keys \{a\}\)/.test(s.title ?? '') && /\.map\(\)/.test(s.text), 'React’s own error is a sentence, not a number to look up: ' + s.title);
  await p.fill(editor, OK_APP);
  await gone(p);

  // from a click, later: the page is still there under it
  await p.fill(editor, 'function save() {\n  sendIt();\n}\n\nexport default function App() {\n  return <button id="b" onClick={() => save()}>Save</button>;\n}\n');
  await canvas.locator('#b').click({ timeout: 20000 });
  s = await says(p, /sendIt/);
  check(s.title === 'ReferenceError: sendIt is not defined' && s.place === 'src/App.jsx:2' && /^save App\.jsx:2/.test(s.calls[0] ?? '') && s.calls.length === 2, 'an error in a click: its line, and the calls it came through ' + JSON.stringify([s.place, s.calls]));
  await p.locator(screen).getByRole('button', { name: /in libraries/ }).click();
  check(/react-dom/.test((await says(p, /sendIt/)).calls.join()), 'React’s own calls show when asked for');
  await p.click('button[aria-label="Close the error"]');
  check((await canvas.locator('#b').isVisible()) && (await p.locator(screen).count()) === 0, 'closed, the page is there as it was');
  await p.click('button:text-is("Show the error")');
  check((await p.locator(screen).count()) === 1, 'and a button brings the error back');

  // doesn't compile: the words Babel has for it, as in a React project
  await p.fill(editor, 'export default function App() {\n  return (\n    <div>\n      <p>Hi</div>\n    </p>\n  );\n}\n');
  s = await says(p, /closing tag/);
  check(s.kind === 'The code doesn’t compile' && s.title === 'Expected corresponding JSX closing tag for <p>.' && s.place === 'src/App.jsx:4', 'tags that cross are a compile error, on their line ' + JSON.stringify([s.title, s.place]));
  await p.fill(editor, 'import { Nope } from "./components/Nope";\n\nexport default function App() {\n  return <Nope />;\n}\n');
  s = await says(p, /can’t find/);
  check(s.place === 'src/App.jsx:1' && s.mark?.includes('./components/Nope'), 'an import of a file that isn’t there, on its line ' + JSON.stringify([s.title, s.place, s.mark]));
  await p.fill(editor, 'import _ from "lodash";\n\nexport default function App() {\n  return <p>{_.now()}</p>;\n}\n');
  s = await says(p, /lodash/);
  check(/no package called “lodash”/.test(s.text ?? ''), 'a package the playground hasn’t got: it says so');

  // a warning is not an error screen, and reads as a sentence in the console
  await p.fill(editor, 'export default function App() {\n  return <ul id="list">{[1, 2].map((n) => <li>{n}</li>)}</ul>;\n}\n');
  check(await gone(p), 'a React warning (a missing key) has no error screen');
  await p.click('section[aria-label="Result"] button:has-text("Console")');
  await p.waitForSelector('section[aria-label="Console"] >> text=/unique "key" prop/', { timeout: 5000 }).catch(() => {});
  const log = await p.locator('section[aria-label="Console"]').innerText();
  check(/Each child in a list should have a unique "key" prop/.test(log) && !/%s|React DevTools/.test(log), 'it’s in the console, its blanks filled in');
  check(p.errors().length === 0, 'no page errors ' + p.errors().join(' | '));
  await close();
}

/** A component's own file, in TypeScript and in React Native. */
async function files(b) {
  for (const [kind, path, code, name] of [
    ['react', 'src/components/StatCard.jsx', 'export function StatCard({ stat }) {\n  const label = stat.label;\n\n  return <p>{label.shout()}</p>;\n}\n', 'shout'],
    ['native', 'components/StatCard.jsx', "import { Text } from 'react-native';\n\nexport function StatCard({ stat }) {\n  const label = stat.label;\n  return <Text className=\"text-lg\">{label.shout()}</Text>;\n}\n", 'shout'],
  ]) {
    const { p, close } = await open(b, 'ledger&mode=' + kind);
    await openFile(p, 'StatCard.jsx');
    await p.fill(editor, code);
    const s = await says(p, /shout/);
    const line = code.split('\n').findIndex((l) => l.includes('shout')) + 1;
    check(s.title === 'TypeError: label.shout is not a function' && s.place === path + ':' + line && s.mark === name, kind + ': an error in a component’s file names that file ' + JSON.stringify([s.title, s.place]));
    check(/^<StatCard> StatCard\.jsx/.test(s.components[0] ?? '') && s.components.some((c) => /^<App> App\.jsx/.test(c)) && !/__/.test(s.components.join()), kind + ': the components down to App, none of the preview’s own ' + JSON.stringify(s.components));
    // from the top one, App's row goes to App.jsx
    await p.locator(screen).locator('li button', { hasText: '<App>' }).click();
    await p.waitForTimeout(400);
    check((await p.$eval('[role="tablist"][aria-label="Files"] [aria-selected="true"]', (t) => t.dataset.path)).endsWith('App.jsx'), kind + ': a component’s row opens its file');
    await close();
  }
}

/** A plain page. */
async function html(b) {
  const { p, canvas, close } = await open(b, 'ledger&mode=html');
  await openFile(p, 'script.js');
  const was = await p.evaluate(() => [...document.querySelectorAll('.cm-editor')].find((e) => e.offsetParent).querySelector('.cm-content').innerText);
  await p.fill(editor, 'const a = 1;\nfunction go() {\n  missing(a);\n}\ngo();\n');
  let s = await says(p, /missing/);
  check(s.title === 'ReferenceError: missing is not defined' && s.place === 'script.js:3' && s.mark === 'missing' && s.calls.length === 2, 'HTML: the script’s error, its line and its calls ' + JSON.stringify([s.place, s.calls]));
  await p.fill(editor, 'const a = 1;\nconst b = ;\n');
  s = await says(p, /Unexpected token/);
  check(s.place === 'script.js:2' && /const b = ;/.test(s.line ?? ''), 'HTML: a typo the browser finds, on its line ' + JSON.stringify([s.title, s.place]));
  await p.fill(editor, 'async function load() {\n  throw new Error("No such page");\n}\nload();\n');
  s = await says(p, /No such page/);
  check(s.title === 'Error: No such page' && s.place === 'script.js:2', 'HTML: a promise nobody caught ' + JSON.stringify([s.title, s.place]));
  await p.fill(editor, 'let n = 0;\nwhile (true) {\n  n++;\n}\n');
  s = await says(p, /Stopped the loop/);
  check(/infinite loop/.test(s.title ?? '') && s.place === 'script.js:2', 'HTML: a loop with no end is stopped, on its line ' + JSON.stringify([s.title, s.place]));
  // two different ones: a way to each
  await p.fill(editor, 'setTimeout(() => one(), 0);\nsetTimeout(() => two(), 50);\n');
  await says(p, /one is not defined/);
  await p.waitForSelector(screen + ' >> text="1 of 2"', { timeout: 5000 }).catch(() => {});
  await p.click('button[aria-label="The next error"]');
  check((await says(p, /two/)).title === 'ReferenceError: two is not defined', 'two errors: the arrows go between them');
  // a component's file (a custom element)
  await p.fill(editor, was);
  await gone(p);
  await openFile(p, 'stat-card.js');
  await p.fill(editor, 'class StatCard extends HTMLElement {\n  connectedCallback() {\n    this.paint();\n  }\n}\ncustomElements.define("stat-card", StatCard);\n');
  s = await says(p, /paint/);
  check(s.place === 'components/stat-card.js:3', 'HTML: an error in a component’s file names that file ' + JSON.stringify([s.title, s.place]));
  check((await canvas.locator('h1').count()) === 1, 'and the page is under it');
  check(p.errors().length === 0, 'no page errors ' + p.errors().join(' | '));
  await close();
}

/** On a phone: the screen fits, its buttons are a finger's size, and it goes to the code. */
async function phone(b) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/playground?errors#example=ledger&mode=react');
  await p.frameLocator('iframe[title="Playground canvas"]').getByText(/Good morning/).first().waitFor({ timeout: 40000 });
  await p.click('button:has-text("Code")');
  await p.waitForSelector(editor);
  await p.fill(editor, 'export default function App() {\n  return <p>{aVeryLongNameThatIsNotDefinedAnywhereAtAll.withAnotherLongName}</p>;\n}\n');
  await p.click('nav button:has-text("Result"), [role="tablist"] button:has-text("Result"), button:has-text("Result")');
  await says(p, /not defined/);
  const fit = await p.evaluate((sel) => {
    const s = document.querySelector(sel);
    return { wider: s.scrollWidth - s.clientWidth, page: document.documentElement.scrollWidth - innerWidth, small: [...s.querySelectorAll('button')].map((x) => Math.round(x.getBoundingClientRect().height)).filter((h) => h < 44) };
  }, screen);
  check(fit.wider <= 0 && fit.page <= 0 && fit.small.length === 0, 'on a phone it fits, every button 44px or taller ' + JSON.stringify(fit));
  await p.locator(screen).locator('button[title="Open it in the code"]').first().click();
  await p.waitForTimeout(500);
  check(await p.locator(editor).isVisible(), 'and a tap on the file goes to the Code view');
  await ctx.close();
}

/** The other browsers: the file and the line come out of their stacks too. */
async function other(type) {
  const b = await type.launch();
  const { p, close } = await open(b, 'ledger&mode=react');
  await openFile(p, 'StatCard.jsx');
  await p.fill(editor, 'export function StatCard({ stat }) {\n  const label = stat.label;\n\n  return <p>{label.shout()}</p>;\n}\n');
  const s = await says(p, /shout/);
  check(s.place === 'src/components/StatCard.jsx:4' && /^<StatCard> /.test(s.components[0] ?? ''), type.name() + ': the file, the line and the component ' + JSON.stringify([s.title, s.place, s.components]));
  await openFile(p, 'src/App.jsx');
  await p.fill(editor, '\nexport default function App() {\n  return <p>{nothing}</p>;\n}\n');
  const t = await says(p, /nothing/);
  check(t.place === 'src/App.jsx:3', type.name() + ': the main script’s line too ' + JSON.stringify([t.title, t.place]));
  await close();
  await b.close();
}

const b = await chromium.launch();
await Promise.all([react(b), files(b), html(b)]);
await Promise.all([phone(b), other(firefox), other(webkit)]);
await b.close();
finish();
