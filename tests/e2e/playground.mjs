// The playground from start to end: an example renders, the devices and dark mode work, a class
// gets its fix, scripts run but can't reach the site, and a share link brings everything back.
import { chromium } from 'playwright';
import { cdnPage, openExample } from './example-link.js';
import { check, finish, siteErrors } from './check.js';
import { menu, openFile } from './studio.js';

const base = 'http://localhost:5176';

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errors = siteErrors(page);

// playground: HTML + a script on a sandboxed canvas (an opaque origin: the page reaches it only through Playwright's frame API)
await page.goto(base + '/playground', { waitUntil: 'networkidle' });
const canvasFrame = () => page.frames().find((f) => f !== page.mainFrame() && f.url() === 'about:srcdoc');
const canvasEval = async (fn, arg) => {
  for (let i = 0; i < 50; i++) {
    try {
      return await canvasFrame().evaluate(fn, arg);
    } catch {
      // the canvas was just replaced (a fresh run): try again
      await page.waitForTimeout(100);
    }
  }
  throw new Error('canvas never settled');
};
await page.waitForFunction(() => document.querySelector('iframe[title="Playground canvas"]')?.srcdoc.includes('Quiet rooms'), null, { timeout: 15000 });
await page.waitForTimeout(1500);
const first = await canvasEval(() => ({
  bar: getComputedStyle(document.querySelector('body > header')).position,
  projects: document.querySelectorAll('project-card h3').length,
}));
check(first.bar === 'sticky' && first.projects === 6, 'playground renders the first example and runs its script, which loads its components (' + JSON.stringify(first) + ')');
// its own page: full screen, the code beside the preview, nothing of the docs around it
const boxes = await page.evaluate(() => {
  const ed = document.querySelector('.cm-editor').closest('section').getBoundingClientRect();
  const pv = document.querySelector('iframe[title="Playground canvas"]').closest('section').getBoundingClientRect();
  return { beside: pv.left >= ed.right - 1, bottom: Math.round(Math.max(ed.bottom, pv.bottom)), scrollH: document.documentElement.scrollHeight };
});
const pgChrome = await page.evaluate(() => ({
  header: !document.querySelector('header nav[aria-label="Site"] a[aria-current="page"][href="/playground"]'),
  footer: !!document.querySelector('footer'),
  sidebar: !!document.querySelector('aside nav[aria-label="Documentation"]'),
  text: !!document.querySelector('main article'),
}));
check(Object.values(pgChrome).every((v) => !v), 'the playground alone, under a bar of its own with the site’s links: no footer, sidebar or page text ' + JSON.stringify(pgChrome));
check(boxes.beside && boxes.bottom <= 900 && boxes.scrollH <= 900, 'full screen: code beside the preview, filling the window without scrolling ' + JSON.stringify(boxes));

// responsive: the navbar's links show from md up, and its menu button works below
await openExample(page, base, 'navbar');
await page.click('[aria-label="Size"] button:text-is("Phone")');
await page.waitForTimeout(1200);
const links390 = await canvasEval(() => getComputedStyle(document.querySelector('.md\\:flex')).display);
await canvasFrame().click('#menu');
await page.waitForTimeout(400);
const menuOpen = await canvasEval(() => ({ expanded: document.getElementById('menu').getAttribute('aria-expanded'), opacity: getComputedStyle(document.getElementById('panel')).opacity }));
check(links390 === 'none' && menuOpen.expanded === 'true' && menuOpen.opacity === '1', 'at 390px the links fold away and the menu button opens the panel (' + JSON.stringify(menuOpen) + ')');
await page.click('[aria-label="Size"] button:text-is("Desktop")');
await page.waitForTimeout(700);
const links1280 = await canvasEval(() => getComputedStyle(document.querySelector('.md\\:flex')).display);
check(links1280 === 'flex', 'at 1280px the links show (md: from the canvas width)');
// phone: real size, scaled into the panel, and rotation
await page.click('[aria-label="Size"] button:text-is("Phone")');
await page.waitForTimeout(600);
const phone = await page.evaluate(() => { const f = document.querySelector('iframe[title="Playground canvas"]'); return { w: f.offsetWidth, h: f.offsetHeight }; });
check(phone.w === 390 && phone.h === 844, 'phone view is 390×844 (' + JSON.stringify(phone) + ')');
await page.click('button[aria-label="Turn it on its side"]');
await page.waitForTimeout(700);
const turned = await page.evaluate(() => { const f = document.querySelector('iframe[title="Playground canvas"]'); return f.offsetWidth + 'x' + f.offsetHeight; });
const linksTurned = await canvasEval(() => getComputedStyle(document.querySelector('.md\\:flex')).display);
check(turned === '844x390' && linksTurned === 'flex', 'rotating the phone swaps it to 844×390, and md: kicks in (' + turned + ')');
await page.click('button[aria-label="Turn it upright"]');
await page.click('[aria-label="Size"] button:text-is("Desktop")');

// dark canvas
const darkBefore = await canvasEval(() => document.documentElement.classList.contains('dark'));
await menu(page, 'dark');
await page.waitForTimeout(400);
const darkAfter = await canvasEval(() => document.documentElement.classList.contains('dark'));
check(darkBefore !== darkAfter, 'canvas dark mode toggles on its own');

// runtime classes: the color explorer builds bg-<family>-<shade> in its script, and the CSS follows
await openExample(page, base, 'colors');
await page.waitForTimeout(700);
await canvasFrame().click('button[title="rose"]');
await canvasFrame().fill('#shade', '9');
await page.waitForTimeout(800);
const card = await canvasEval(() => ({ cls: document.getElementById('card').className, bg: getComputedStyle(document.getElementById('card')).backgroundColor }));
check(card.cls.includes('bg-rose-9') && card.bg !== 'rgba(0, 0, 0, 0)', 'a class the script builds at runtime gets its CSS (' + card.bg + ')');

// typing, the Tailwind-shade fix, and the script tab
await openFile(page, 'script');
await page.fill('.cm-editor:visible .cm-content', '');
await openFile(page, 'index.html');
// (a whole page, as HTML mode has one: kbach.config.js, then Kbach's CDN script, which styles #t)
await page.fill('.cm-editor:visible .cm-content', cdnPage('<div id="t" class="p-6 rounded-xl bg-blue-500 text-white">hi</div><img src="x" onerror="try { parent.__pwned = 1 } catch {}">'));
await page.waitForTimeout(800);
const fix = page.locator('section[aria-label="Code"] button:has-text("Fix 1 class")');
check((await fix.count()) === 1, 'unknown bg-blue-500: the editor status bar offers Fix 1 class');
await fix.click();
await page.waitForTimeout(800);
const fixed = await page.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
// (the CDN script styles the new class a moment after the page changes)
let bg = '';
for (let i = 0; i < 40 && bg !== 'rgb(59, 130, 246)'; i++) {
  bg = await canvasEval(() => getComputedStyle(document.getElementById('t')).backgroundColor);
  if (bg !== 'rgb(59, 130, 246)') await page.waitForTimeout(100);
}
check(fixed.includes('bg-blue-6 ') && bg === 'rgb(59, 130, 246)', 'one click applies the fix (' + bg + ')');

// a script runs, logs to the console, and still can't reach the docs page
await openFile(page, 'script');
await page.fill('.cm-editor:visible .cm-content', [
  "document.getElementById('t').textContent = 'from the script';",
  "console.log('hello', { a: 1 });",
  "let reached = 'no';",
  "try { parent.document.title = 'pwned'; reached = 'yes'; } catch { }",
  "try { parent.localStorage.setItem('pwned', '1'); reached = 'yes'; } catch { }",
  "console.info('reached the page:', reached);",
].join('\n'));
await page.waitForTimeout(1500);
const ran = await canvasEval(() => document.getElementById('t').textContent);
await page.click('section[aria-label="Result"] button:has-text("Console")');
const consoleText = await page.locator('section[aria-label="Console"] .font-mono.leading-5').innerText();
check(ran === 'from the script' && consoleText.includes('hello { a: 1 }'), 'the script runs and console.log shows in the console');
check(consoleText.includes('reached the page: no') && (await page.title()) !== 'pwned' && (await page.evaluate(() => window.__pwned === undefined && localStorage.getItem('pwned') === null)), 'the script and inline handlers cannot reach the docs page');
// an infinite loop is stopped, with its line
await page.fill('.cm-editor:visible .cm-content', 'let n = 0;\nwhile (true) {\n  n++;\n}');
await page.waitForTimeout(4500);
const loopText = await page.locator('section[aria-label="Console"] .font-mono.leading-5').innerText();
check(/Stopped the loop on line 2/.test(loopText) && loopText.includes('script.js:2'), 'an infinite loop is stopped and reported with its line');
// TypeScript
await page.click('[aria-label="Script language"] button:has-text("TS")');
await page.fill('.cm-editor:visible .cm-content', "interface P { n: number }\nconst p: P = { n: 2 };\nconsole.log('ts', p.n * 21);");
await page.waitForTimeout(1500);
const tsText = await page.locator('section[aria-label="Console"] .font-mono.leading-5').innerText();
check(tsText.includes('ts 42') && (await page.$('button[role="tab"]:has-text("script.ts")')) !== null, 'TypeScript compiles and runs (script.ts)');
await page.click('button[aria-label="Close the console"]');

// the generated CSS: kbach.css, from the menu
await menu(page, 'css');
// (the editor draws the file just after it opens)
await page.locator('.cm-editor:visible .cm-line', { hasText: 'Generated by Kbach' }).waitFor();
await page.waitForTimeout(300);
const generated = await page.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join(String.fromCharCode(10)));
check(generated.includes('.rounded-xl {') && generated.includes('.bg-blue-6 {'), 'the kbach.css tab lists the generated rules');
await openFile(page, 'index.html');

// share link restores the HTML and the script
// (Share goes to the new link: the page loads again from it)
await Promise.all([page.waitForEvent('load'), page.click('button:text-is("Share")')]);
const link = await page.evaluate(() => navigator.clipboard.readText());
check(link === page.url() && link.includes('/playground#code=') && link.includes('&js=') && link.includes('&lang=ts'), 'Share copies a link with the code and the script, and goes to it');
await page.evaluate(() => localStorage.clear());
await page.goto('about:blank'); // the link only differs by its #hash: load it fresh
await page.goto(link, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const restored = await page.$$eval('.cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
const restoredTab = await page.$('button[role="tab"]:has-text("script.ts")');
check(restored.includes('id="t"') && restored.includes('bg-blue-6') && !!restoredTab, 'opening the shared link restores the code and the script');

check(errors.length === 0, 'no page errors' + (errors.length ? ':\n   ' + errors.join('\n   ') : ''));
await browser.close();
finish();
