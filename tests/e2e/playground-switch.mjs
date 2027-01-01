// The playground's switches.
// - JS / TS: an example as it is loads its other files (each .jsx ↔ .tsx twin). Other code: TS → JS
//   takes the types out, so the code still runs, and Undo brings the TypeScript back.
// - Asking first: another example, HTML / React, or a blank page replaces the code, so with
//   changes to lose a dialog asks first. Unchanged code switches at once.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { openExample } from './example-link.js';
import { menu, menuEntries, problemsText, withAllFiles } from './studio.js';

const U = 'http://localhost:5176/playground';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
await withAllFiles(ctx);
const errors = [];

const open = async (hash) => {
  const p = await ctx.newPage();
  pageErrors(p, errors);
  await p.goto(U + hash, { waitUntil: 'networkidle' });
  // (drawn: code typed before the page is ready would land in the wrong place)
  await p.frameLocator('iframe[title="Playground canvas"]').locator('h1, button, #root > *').first().waitFor({ state: 'attached' });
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
// (by its whole name: "React" is also in "React Native")
const kind = (p, name) => p.locator('[aria-label="Kind of page"] button:text-is("' + name + '")');
const notice = (p) => p.locator('text=/Now JavaScript|TypeScript is back/').first().textContent({ timeout: 3000 }).catch(() => null);

// the project's files, as the Explorer lists them (an untouched example isn't saved)
const savedFiles = async (p) => {
  await p.waitForTimeout(700);
  return p.locator('nav[aria-label="Explorer"] button[data-path]').evaluateAll((els) => els.map((e) => e.dataset.path));
};

// --- TS → JS on an HTML page: the checklist's script.ts, without its types, still runs
{
  const p = await ctx.newPage();
  pageErrors(p, errors);
  await openExample(p, 'http://localhost:5176', 'checklist');
  await p.waitForTimeout(1500);
  await scriptTab(p).click();
  await p.locator('[aria-label="Script language"] button', { hasText: 'JS' }).click();
  await p.waitForTimeout(3500);
  const js = await editorText(p);
  check(!/interface Step|: Step\[\]|as HTMLUListElement|\): void/.test(js) && js.includes('function render()'), 'HTML: switched to JS, the script has no types left');
  check((await scriptTab(p).textContent()).includes('script.js'), 'HTML: the file is script.js now');
  check(/Now JavaScript/.test((await notice(p)) ?? ''), 'HTML: a notice says the types were taken out, with Undo');
  // the script runs: it lists the steps
  check((await frame(p).locator('#list li').count()) === 5, 'HTML: the JavaScript runs (the list is drawn)');
  await p.getByRole('button', { name: 'Undo' }).click();
  await p.waitForTimeout(1500);
  check((await scriptTab(p).textContent()).includes('script.ts') && (await editorText(p)).includes('interface Step'), 'HTML: Undo brings the TypeScript back');
  await p.close();
}

// --- JSX ↔ TSX on an example as it is: its own typed files come in (no problems), and back
const lang = (p, name) => p.locator('[aria-label="Script language"] button', { hasText: name });
{
  const p = await open('#example=ledger');
  await scriptTab(p).click();
  await lang(p, 'TSX').click();
  await p.waitForTimeout(6000);
  const files = await savedFiles(p);
  check((await scriptTab(p).textContent()).includes('App.tsx') && files.includes('src/components/StatCard.tsx') && files.includes('src/lib/data.ts') && !files.some((f) => /^src\/(?:components|lib)\/.*\.jsx?$/.test(f)), 'React example → TSX: App.tsx, and every component and lib file is its typed twin (' + files.slice(0, 4).join(', ') + ' …)');
  check((await problemsText(p)) === 'No problems', 'React example → TSX: TypeScript finds no problems (' + (await problemsText(p)) + ')');
  check(!(await p.locator('text=/Now JavaScript|TypeScript is back/').count()), 'React example → TSX: no Undo notice (the example is as it was)');
  check(((await frame(p).locator('#root').innerText().catch(() => '')) ?? '').includes('Transactions'), 'React example → TSX: the preview draws it');
  await lang(p, 'JSX').click();
  await p.waitForTimeout(1500);
  check((await scriptTab(p).textContent()).includes('App.jsx') && (await savedFiles(p)).includes('src/components/StatCard.jsx'), 'and → JSX: App.jsx and the .jsx files again');
  await kind(p, 'HTML').click();
  await p.waitForTimeout(1500);
  check((await dialog(p).count()) === 0 && (await kind(p, 'HTML').getAttribute('aria-pressed')) === 'true', 'after JSX → TSX → JSX it is still the example: HTML at once, no question');
  await p.close();
}
{
  const p = await open('#example=tempo&mode=native');
  await scriptTab(p).click();
  await lang(p, 'TSX').click();
  await p.waitForTimeout(6000);
  check((await scriptTab(p).textContent()).includes('App.tsx') && (await savedFiles(p)).includes('components/PlayerSheet.tsx') && (await problemsText(p)) === 'No problems', 'React Native example → TSX: the typed files, no problems');
  // then React keeps the design and TypeScript: Tempo's React version
  await kind(p, 'React').click();
  await p.waitForTimeout(3500);
  check((await scriptTab(p).textContent()).includes('App.tsx') && (await savedFiles(p)).includes('src/components/TrackRow.tsx'), 'then React: the same design (Tempo) as a React app, in TypeScript too');
  await p.close();
}
// edited code is kept as written: to TS nothing changes (and TypeScript then says what needs types)
{
  const p = await open('#example=ledger');
  await scriptTab(p).click();
  await p.locator('.cm-editor:visible .cm-content').click();
  await p.keyboard.press('Control+End');
  await p.keyboard.type('\nexport const twice = (n) => n * 2; // my change');
  await p.waitForTimeout(800);
  await lang(p, 'TSX').click();
  await p.waitForTimeout(6000);
  const text = await editorText(p);
  check(text.includes('// my change') && text.includes('(n) =>'), 'edited code → TSX: kept as written');
  check(/^\d+ problem/.test(await problemsText(p)), 'edited code → TSX: TypeScript shows what needs types');
  // and back to JSX: the types come out, and the page still draws
  await lang(p, 'JSX').click();
  await p.waitForTimeout(4500);
  const drawn = (await frame(p).locator('#root').innerText().catch(() => '')).trim();
  check((await scriptTab(p).textContent()).includes('App.jsx') && drawn.includes('Transactions'), 'edited TSX → JSX: App.jsx, and the preview still draws the page (' + drawn.slice(0, 30) + ')');
  await p.close();
}

// --- asking first
{
  const p = await open('#example=atelier');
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

  // a blank page from the menu asks the same
  await menu(p, 'blank');
  await p.waitForTimeout(500);
  check(/Start a blank page\?/.test((await dialog(p).textContent().catch(() => '')) ?? ''), 'a blank page asks first');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);

  // another example from the gallery asks the same
  await menu(p, 'gallery');
  await p.waitForTimeout(800);
  await p.locator('[role="dialog"][aria-label="Designs"] button', { hasText: 'Tempo' }).first().click();
  await p.waitForTimeout(500);
  check(/Open Tempo.*\?/.test((await dialog(p).textContent().catch(() => '')) ?? ''), 'another example asks first (' + ((await dialog(p).textContent().catch(() => '')) ?? '').slice(0, 40) + ')');

  // confirmed: it's swapped
  await dialog(p).getByRole('button', { name: /^Open / }).click();
  await p.waitForTimeout(2000);
  check((await dialog(p).count()) === 0 && !(await editorText(p)).includes('// my change') && /Tempo/.test(await p.locator('header, body').first().innerText()), 'confirmed: the example is loaded');
  await p.close();
}

// --- a blank page asks only once the reader has changed it
{
  const p = await open('#example=atelier');
  await menu(p, 'blank');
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

// --- leaving with changes asks first: the logo, a link of the site, and closing or
// reloading the tab (the browser's own question); the code is kept for "Bring back my last code"
{
  const p = await open('#example=atelier');
  const back = p.getByRole('link', { name: 'Kbach home' });
  // unchanged: the logo goes at once
  await back.click();
  await p.waitForURL((u) => !u.pathname.startsWith('/playground'), { timeout: 5000 }).catch(() => {});
  check(!new URL(p.url()).pathname.startsWith('/playground'), 'unchanged: the logo leaves at once (' + new URL(p.url()).pathname + ')');
  await p.goto(U + '#example=atelier', { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);

  // changed: the logo asks, no "undo it right after" line (leaving has no Undo); Keep editing stays
  // (typed inside <body>: after </html> the skeleton lock keeps only whitespace)
  await p.locator('.cm-editor:visible .cm-line', { hasText: '<body' }).first().click();
  await p.keyboard.press('End');
  await p.keyboard.press('End'); // (the line wraps: the first goes to the end of its row)
  await p.keyboard.type('\n<!-- leaving -->');
  await p.waitForTimeout(800);
  await back.click();
  await p.waitForTimeout(400);
  const asked = (await dialog(p).textContent().catch(() => '')) ?? '';
  check(/Leave the playground\?/.test(asked) && /Bring back my last code/.test(asked) && !/undo it right after/.test(asked), 'changed: the logo asks first, saying the code can be restored (' + asked.slice(0, 60) + ')');
  await p.getByRole('button', { name: 'Keep editing' }).click();
  await p.waitForTimeout(300);
  check(new URL(p.url()).pathname === '/playground', 'Keep editing: still in the playground');

  // a link to another page of the site asks the same; Leave goes there (the playground has none of
  // its own today, so the test adds one, as a docs link in a panel would be)
  const href = '/introduction';
  await p.evaluate((h) => {
    const a = document.createElement('a');
    a.href = h;
    a.id = 'kb-test-link';
    a.textContent = 'Introduction';
    a.style.cssText = 'position:fixed;left:50%;top:50%;z-index:99;background:#fff;padding:8px';
    document.body.append(a);
  }, href);
  await p.click('#kb-test-link');
  await p.waitForTimeout(400);
  check((await dialog(p).count()) === 1 && new URL(p.url()).pathname === '/playground', 'a link to another page (' + href + ') asks first');
  await dialog(p).getByRole('button', { name: 'Leave' }).click();
  await p.waitForURL((u) => !u.pathname.startsWith('/playground'), { timeout: 5000 }).catch(() => {});
  check(new URL(p.url()).pathname === href.split('#')[0].split('?')[0], 'Leave: goes there (' + new URL(p.url()).pathname + ')');

  // back in the playground: the code can be restored
  await p.goto(U, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2500);
  await p.getByRole('button', { name: 'Bring back my last code' }).click();
  await p.waitForTimeout(1500);
  check((await saved(p)).includes('<!-- leaving -->'), '“Bring back my last code” brings the code back');

  // closing or reloading the tab with changes: the page asks the browser for its "leave site?"
  // question (a cancelable beforeunload, prevented). (Whether Chromium then shows it also depends on
  // its own user-activation rules, so the event is checked, not the browser's box.)
  const blocks = () => p.evaluate(() => {
    const e = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(e);
    return e.defaultPrevented;
  });
  check(await blocks(), 'closing or reloading the tab with changes: the browser is asked to check first');
  await p.close();
  // and without changes, it isn't
  const q = await open('#example=atelier');
  check(!(await q.evaluate(() => {
    const e = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(e);
    return e.defaultPrevented;
  })), 'without changes, closing the tab asks nothing');
  await q.close();
}

// --- a whole page pasted into index.html takes its place, not inside <body>
{
  const p = await open('#example=atelier');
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
  check(doc.includes('Pasted page') && doc.includes('lang="km"') && doc.includes('<title>Mine</title>') && !doc.includes('Quiet rooms'), 'pasted page: it replaced index.html, its own lang and title kept');
  check(doc.includes('cdn.jsdelivr.net/npm/kbach-browser') && doc.includes('kbach.config.js') && /<script[^>]*src="script\.js"/.test(doc), 'pasted page: Kbach’s CDN setup and script.js are still loaded');
  check((await frame(p).locator('h1').first().textContent().catch(() => '')).trim() === 'Pasted page', 'pasted page: the preview shows it');
  await p.keyboard.press('Control+z');
  await p.waitForTimeout(1500);
  check((await frame(p).locator('h1').first().textContent().catch(() => '')).includes('Quiet rooms'), 'pasted page: Ctrl+Z brings the old index.html back');

  // a snippet (no <html>) pastes where the cursor is, as usual (from the top: the undo scrolled away)
  await p.keyboard.press('Control+Home');
  await p.waitForTimeout(300);
  await p.locator('.cm-editor:visible .cm-line', { hasText: '<body' }).first().click();
  await p.keyboard.press('End');
  await p.keyboard.press('End'); // (the line wraps: the first goes to the end of its row)
  await paste('\n<p>snippet</p>');
  await p.waitForTimeout(800);
  const after = await saved(p);
  check(after.includes('<p>snippet</p>') && after.includes('Quiet rooms') && (after.match(/^<html/gim) ?? []).length === 1, 'a snippet pastes where the cursor is, the page kept'); // (a comment in the page says <html> too)

  // Ctrl+A, Backspace: the page Clear all makes, Kbach's setup and the script tag kept
  await p.locator('.cm-editor:visible .cm-content').click();
  await p.keyboard.press('Control+a');
  await p.keyboard.press('Backspace');
  await p.waitForTimeout(1500);
  const cleared = await saved(p);
  check(
    !cleared.includes('Quiet rooms') && !cleared.includes('snippet') && cleared.includes('cdn.jsdelivr.net/npm/kbach-browser') && cleared.includes('kbach.config.js') && /<script[^>]*src="script\.js"/.test(cleared),
    'Ctrl+A, Backspace: the page is emptied, Kbach’s CDN setup and script.js kept',
  );
  // and the same text Clear all in the menu leaves
  await p.keyboard.press('Control+z');
  await p.waitForTimeout(800);
  check((await saved(p)).includes('Quiet rooms'), 'Ctrl+Z after it brings the page back');
  await menu(p, 'clear');
  await p.waitForTimeout(1500);
  check((await saved(p)) === cleared, 'it leaves index.html as Clear all in the menu does');
  await p.close();
}

// --- the site's theme: the header's sun and moon, in the menu too, for the smallest phones; the preview follows it
{
  const p = await open('');
  const siteDark = () => p.evaluate(() => document.documentElement.classList.contains('dark'));
  const previewDark = () => frame(p).locator('html').evaluate((el) => el.classList.contains('dark'));
  const toggle = p.getByRole('button', { name: 'Switch between light and dark' });
  check(await toggle.isVisible(), 'the playground header has the site’s light and dark button');
  await toggle.click();
  await p.waitForTimeout(400);
  check((await siteDark()) && (await previewDark()), 'Dark: the playground turns dark, and the preview with it');
  await menu(p, 'dark');
  await p.waitForTimeout(300);
  check((await siteDark()) && !(await previewDark()), 'the menu’s dark mode for the result switches only the result');
  await toggle.click();
  await p.waitForTimeout(400);
  check(!(await siteDark()) && !(await previewDark()), 'Light: the playground turns light');
  // a phone keeps it; the smallest one has no room, so it's in ⋯
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(400);
  check(await toggle.isVisible(), 'a phone: the button stays in the header');
  await p.setViewportSize({ width: 320, height: 640 });
  await p.waitForTimeout(400);
  check(!(await toggle.isVisible()), 'the smallest phone: it leaves the header');
  const themes = (await menuEntries(p)).filter((i) => i.id.startsWith('site-'));
  check(themes.some((i) => i.id === 'site-dark'), '…and the menu has it (' + themes.map((i) => i.text).join(' / ') + ')');
  await menu(p, 'site-dark');
  await p.waitForTimeout(400);
  check(await siteDark(), 'dark in the menu turns the playground dark');
  await p.evaluate(() => localStorage.clear());
  await p.close();
}

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
