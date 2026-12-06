// The playground's switches (2026-12-05).
// - JS / TS: TS → JS takes the types out, so the code still runs. Before, the types stayed: the
//   script stopped at the first one (a SyntaxError), and a React page went blank. Undo brings the
//   TypeScript back.
// - Asking first: another example, HTML / React, or a blank page replaces the code in the editor,
//   so when there are changes to lose, a dialog says so first (the user: "alert text that
//   everything will lose if they change to new example or switch to react or html"). Unchanged
//   code switches at once.
import { chromium } from 'playwright';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const U = 'http://localhost:5176/playground';
const b = await chromium.launch();
const errors = [];

const open = async (hash) => {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('pageerror', (e) => !/about:srcdoc/.test(e.stack || '') && errors.push(e.message));
  await p.goto(U + hash, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  return p;
};
// the whole index.html, as the playground saves it (the editor only draws the lines in view)
const saved = async (p) => {
  await p.waitForTimeout(700);
  return p.evaluate(() => localStorage.getItem('kbach-playground-code') ?? '');
};
const editorText = (p) => p.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
const scriptTab = (p) => p.locator('[role="tablist"][aria-label="Files"] [role="tab"]').filter({ hasText: /script\.|App\./ });
const frame = (p) => p.frameLocator('iframe').first();
const dialog = (p) => p.locator('[role="alertdialog"]');
const kind = (p, name) => p.locator('[aria-label="Kind of page"] button', { hasText: name });
const notice = (p) => p.locator('text=/Now JavaScript|TypeScript is back/').first().textContent({ timeout: 3000 }).catch(() => null);

// --- TS → JS on an HTML page: the sign-up form's script.ts, without its types, still runs
{
  const p = await open('#example=5-signup');
  await scriptTab(p).click();
  await p.locator('[aria-label="Script language"] button', { hasText: 'JS' }).click();
  await p.waitForTimeout(3500);
  const js = await editorText(p);
  check(!/querySelector<|: string|\bas Strength|type Strength/.test(js) && js.includes('function strength(value)'), 'HTML: switched to JS, the script has no types left');
  check((await scriptTab(p).textContent()).includes('script.js'), 'HTML: the file is script.js now');
  check(/Now JavaScript/.test((await notice(p)) ?? ''), 'HTML: a notice says the types were taken out, with Undo');
  // the script runs: typing a password fills the strength meter
  await frame(p).locator('#password').fill('Abc123!xyz');
  await p.waitForTimeout(600);
  check((await frame(p).locator('#strength-label').textContent()).trim() === 'Strong', 'HTML: the JavaScript runs (the strength meter reacts to the password)');
  await p.getByRole('button', { name: 'Undo' }).click();
  await p.waitForTimeout(1500);
  check((await scriptTab(p).textContent()).includes('script.ts') && (await editorText(p)).includes('querySelector<HTMLFormElement>'), 'HTML: Undo brings the TypeScript back');
  await p.close();
}

// --- TSX → JSX on a React page: the preview isn't blank
{
  const p = await open('#example=5-signup&mode=react');
  await scriptTab(p).click();
  await p.locator('[aria-label="Script language"] button', { hasText: 'JSX' }).click();
  await p.waitForTimeout(4500);
  const jsx = await editorText(p);
  check(!/: string|useRef<|useState</.test(jsx) && jsx.includes('className='), 'React: switched to JSX, App.jsx has no types and keeps its JSX');
  const drawn = (await frame(p).locator('#root').innerText().catch(() => '')).trim();
  check(drawn.includes('Create your account'), 'React: the preview still draws the page (' + drawn.slice(0, 30) + ')');
  await p.close();
}

// --- asking first
{
  const p = await open('#example=1-landing');
  // nothing changed: React at once, no question
  await kind(p, 'React').click();
  await p.waitForTimeout(1500);
  check((await dialog(p).count()) === 0 && (await kind(p, 'React').getAttribute('aria-pressed')) === 'true', 'unchanged example: switches to React without asking');

  // a change, then HTML: asked first; Cancel keeps it all
  await p.locator('.cm-editor:visible .cm-content').click();
  await p.keyboard.press('Control+End');
  await p.keyboard.type('\n// my change');
  await p.waitForTimeout(800);
  await kind(p, 'HTML').click();
  await p.waitForTimeout(500);
  const text = (await dialog(p).textContent().catch(() => '')) ?? '';
  check(/Switch to HTML\?/.test(text) && /won’t be kept/.test(text), 'changed: switching to HTML asks first, saying the changes won’t be kept (' + text.slice(0, 80) + ')');
  check((await p.evaluate(() => document.activeElement?.textContent)) === 'Keep editing', 'the focus starts on Keep editing');
  await p.getByRole('button', { name: 'Keep editing' }).click();
  await p.waitForTimeout(500);
  check((await dialog(p).count()) === 0 && (await kind(p, 'React').getAttribute('aria-pressed')) === 'true' && (await editorText(p)).includes('// my change'), 'Keep editing: still React, the change kept');

  // Esc keeps it too
  await kind(p, 'HTML').click();
  await p.waitForTimeout(400);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  check((await dialog(p).count()) === 0 && (await kind(p, 'React').getAttribute('aria-pressed')) === 'true', 'Esc: closes the question, still React');

  // a blank page from the command palette asks the same
  await p.keyboard.press('Control+Shift+P');
  await p.keyboard.type('New blank page');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(500);
  check(/Start a blank page\?/.test((await dialog(p).textContent().catch(() => '')) ?? ''), 'a blank page asks first');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);

  // another example from the gallery asks the same
  await p.keyboard.press('Control+Shift+P');
  await p.keyboard.type('Open the examples');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(800);
  await p.locator('[role="dialog"][aria-label="Examples"] button', { hasText: 'Pricing' }).first().click();
  await p.waitForTimeout(500);
  check(/Open Pricing.*\?/.test((await dialog(p).textContent().catch(() => '')) ?? ''), 'another example asks first (' + ((await dialog(p).textContent().catch(() => '')) ?? '').slice(0, 40) + ')');

  // confirmed: it's swapped
  await dialog(p).getByRole('button', { name: /^Open / }).click();
  await p.waitForTimeout(2000);
  check((await dialog(p).count()) === 0 && !(await editorText(p)).includes('// my change') && /Pricing/.test(await p.locator('header, body').first().innerText()), 'confirmed: the example is loaded');
  await p.close();
}

// --- a blank page asks only once the reader has changed it (the user: "show only [when the] user
// edit[s] the blank page first")
{
  const p = await open('#example=1-landing');
  await p.keyboard.press('Control+Shift+P');
  await p.keyboard.type('New blank page');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(1500);
  await kind(p, 'React').click();
  await p.waitForTimeout(2500);
  check((await dialog(p).count()) === 0 && (await kind(p, 'React').getAttribute('aria-pressed')) === 'true', 'a blank page as it came: switches to React without asking');
  // typed in: now it asks
  await p.locator('.cm-editor:visible .cm-line', { hasText: 'Write something here' }).first().click();
  await p.keyboard.type('Mine');
  await p.waitForTimeout(800);
  await kind(p, 'HTML').click();
  await p.waitForTimeout(500);
  check((await dialog(p).count()) === 1, 'the blank page typed in: switching asks first');
  await p.close();
}

// --- a whole page pasted into index.html takes its place (the user: "smart replace when … paste
// the code have html>head>body"); before, the skeleton lock put it inside <body>, a page in a page
{
  const p = await open('#example=1-landing');
  const paste = (text) =>
    p.locator('.cm-editor:visible .cm-content').evaluate((el, t) => {
      el.focus();
      const data = new DataTransfer();
      data.setData('text/plain', t);
      el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    }, text);
  await p.locator('.cm-editor:visible .cm-content').click();
  await paste('<!DOCTYPE html>\n<html lang="km">\n<head>\n<title>Mine</title>\n</head>\n<body>\n<h1 class="p-6 text-3xl">Pasted page</h1>\n</body>\n</html>');
  await p.waitForTimeout(2500);
  const doc = await saved(p);
  check((doc.match(/<html/gi) ?? []).length === 1 && (doc.match(/<body/gi) ?? []).length === 1, 'pasted page: one <html> and one <body>, not a page inside a page');
  check(doc.includes('Pasted page') && doc.includes('lang="km"') && doc.includes('<title>Mine</title>') && !doc.includes('One set of classes'), 'pasted page: it replaced index.html, its own lang and title kept');
  check(doc.includes('cdn.jsdelivr.net/npm/@kbach/browser') && doc.includes('kbach.config.js') && /<script[^>]*src="script\.js"/.test(doc), 'pasted page: Kbach’s CDN setup and script.js are still loaded');
  check((await frame(p).locator('h1').first().textContent().catch(() => '')).trim() === 'Pasted page', 'pasted page: the preview shows it');
  await p.keyboard.press('Control+z');
  await p.waitForTimeout(1500);
  check((await frame(p).locator('h1').first().textContent().catch(() => '')).includes('One set of classes'), 'pasted page: Ctrl+Z brings the old index.html back');

  // a snippet (no <html>) pastes where the cursor is, as usual (from the top: the undo scrolled away)
  await p.keyboard.press('Control+Home');
  await p.waitForTimeout(300);
  await p.locator('.cm-editor:visible .cm-line', { hasText: '<body' }).first().click();
  await p.keyboard.press('End');
  await paste('\n<p>snippet</p>');
  await p.waitForTimeout(800);
  const after = await saved(p);
  check(after.includes('<p>snippet</p>') && after.includes('One set of classes') && (after.match(/<html/gi) ?? []).length === 1, 'a snippet pastes where the cursor is, the page kept');

  // Ctrl+A, Backspace: the page Clear all makes, Kbach's setup and the script tag kept (the user: "make
  // the ctrl + a and backspace like clear all button keep the script"); before, they went too
  await p.locator('.cm-editor:visible .cm-content').click();
  await p.keyboard.press('Control+a');
  await p.keyboard.press('Backspace');
  await p.waitForTimeout(1500);
  const cleared = await saved(p);
  check(
    !cleared.includes('One set of classes') && !cleared.includes('snippet') && cleared.includes('cdn.jsdelivr.net/npm/@kbach/browser') && cleared.includes('kbach.config.js') && /<script[^>]*src="script\.js"/.test(cleared),
    'Ctrl+A, Backspace: the page is emptied, Kbach’s CDN setup and script.js kept',
  );
  // and the same text the Clear all button leaves
  await p.keyboard.press('Control+z');
  await p.waitForTimeout(800);
  check((await saved(p)).includes('One set of classes'), 'Ctrl+Z after it brings the page back');
  await p.getByRole('button', { name: 'Clear all' }).click();
  await p.waitForTimeout(1500);
  check((await saved(p)) === cleared, 'it leaves index.html as the Clear all button does');
  await p.close();
}

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
