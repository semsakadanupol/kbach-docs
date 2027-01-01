// The docs pages: every page renders with its CSS, and search, tabs, links, the 404 page and the
// phone menu work.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { check, finish, siteErrors } from './check.js';

const [base = 'http://localhost:5176', shots = 'shots/docs-site'] = process.argv.slice(2);
mkdirSync(shots, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errors = siteErrors(page);

// Every element's classes must have CSS: the static sheet or runtime rules.
async function unstyled() {
  return page.evaluate(() => {
    const sel = [];
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        const walk = (rules) => {
          for (const r of Array.from(rules)) {
            if (r.selectorText) sel.push(r.selectorText);
            if (r.cssRules) walk(r.cssRules);
          }
        };
        walk(sheet.cssRules);
      } catch {}
    }
    const text = sel.join('\n');
    const IGNORE = new Set(['group', 'peer', 'not-prose', 'light', 'dark', 'contents-root']);
    const tokens = new Set();
    document.querySelectorAll('[class]').forEach((el) => {
      const c = el.getAttribute('class');
      if (typeof c === 'string') c.split(/\s+/).forEach((t) => t && tokens.add(t));
    });
    // cm-* and ͼ* are CodeMirror's own classes, styled through adoptedStyleSheets
    // kb-all, kb-i0…: kbach-icons marks every part of a moving icon, and only the parts that move have a rule
    return [...tokens].filter((t) => !IGNORE.has(t) && !t.startsWith('group/') && !/^(cm-|ͼ|kb-(all|i\d+)$)/.test(t) && !text.includes('.' + CSS.escape(t)));
  });
}

const slugs = await (async () => {
  await page.goto(base + '/introduction', { waitUntil: 'networkidle' });
  return page.$$eval('aside nav[aria-label="Documentation"] a[href]', (as) => as.map((a) => a.getAttribute('href')));
})();
// (as many as NAV in lib/docs.ts has)
const pageCount = [...readFileSync(new URL('../../src/lib/docs.ts', import.meta.url), 'utf-8').matchAll(/title: '[^']+', pages: \[([^\]]*)\]/g)].flatMap((m) => m[1].split(',')).length;
check(slugs.length === pageCount, 'sidebar lists ' + slugs.length + ' pages');

// visit every page: title, h1, no missing CSS
const missingAll = new Map();
for (const href of slugs) {
  await page.goto(base + href);
  const h1 = await page.textContent('main h1');
  const title = await page.title();
  if (!h1 || !title.includes('Kbach')) check(false, href + ' has h1 and title');
  for (const t of await unstyled()) missingAll.set(t, href);
}
check(missingAll.size === 0, 'every class on every page has CSS' + (missingAll.size ? ': ' + [...missingAll].map(([t, h]) => t + ' (' + h + ')').join(', ') : ''));

// computed theme colors: light
await page.goto(base + '/installation', { waitUntil: 'networkidle' });
const preH = await page.$eval('main pre', (el) => el.getBoundingClientRect().height + '/' + getComputedStyle(el).marginTop);
check(preH === '56/0px', 'one-line code block is 56px tall with no margin (' + preH + ')');
const bgLight = await page.evaluate(() => getComputedStyle(document.querySelector('.bg-page')).backgroundColor);
check(bgLight === 'rgb(250, 247, 240)', 'light page background is parchment (' + bgLight + ')');
await page.screenshot({ path: shots + '/installation-light.png' });

// theme switch -> dark
await page.click('header button[aria-label="Switch between light and dark"]');
await page.waitForTimeout(100);
const isDarkClass = await page.evaluate(() => document.documentElement.classList.contains('dark'));
const bgDark = await page.evaluate(() => getComputedStyle(document.querySelector('.bg-page')).backgroundColor);
check(isDarkClass && bgDark === 'rgb(26, 33, 37)', 'dark switch: html.dark and slate background (' + bgDark + ')');
const stored = await page.evaluate(() => localStorage.getItem('kbach-theme'));
check(stored === 'dark', 'theme choice saved (' + stored + ')');
await page.screenshot({ path: shots + '/installation-dark.png' });

// reload keeps dark, with no light flash: class is set before the app runs
await page.reload({ waitUntil: 'domcontentloaded' });
const earlyDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
check(earlyDark, 'dark mode applied before the app loads (no flash)');
await page.waitForLoadState('networkidle');

// code tabs (inside the setup panel)
const codeTabs = page.locator('main [role="tabpanel"] [role="tablist"]').first().locator('[role="tab"]');
await codeTabs.nth(1).click();
const code = await page.locator('main [role="tabpanel"] [role="tablist"]').first().locator('xpath=../..').locator('pre').textContent();
check((await codeTabs.nth(1).getAttribute('aria-selected')) === 'true' && code.includes('pnpm add'), 'code tabs switch (pnpm)');

// copy button
await page.locator('button[aria-label="Copy code"]').first().click();
const clip = await page.evaluate(() => navigator.clipboard.readText());
check(clip.includes('kbach-'), 'copy button copies the code (' + clip.slice(0, 40) + ')');

// setup picker: one page, four setups
const setups = await page.$$eval('[role="tablist"][aria-label="Choose your setup"] [role="tab"]', (els) => els.map((e) => e.textContent));
check(setups.length === 4, 'setup picker has 4 tabs (' + setups.join(' | ') + ')');
const tocTexts = () => page.$$eval('nav[aria-label="On this page"] a', (as) => as.map((a) => a.textContent));
check((await tocTexts()).includes('Add the plugin') && !(await tocTexts()).includes('Add the Babel plugin'), 'TOC lists only the Vite tab headings');
await page.click('[role="tab"]#tab-nextjs');
await page.waitForTimeout(150);
check(page.url().endsWith('/installation?tab=nextjs'), 'picking Next.js puts ?tab=nextjs in the URL (' + page.url().replace(base, '') + ')');
check(!!(await page.$('#next-plugin')) && !(await page.$('#vite-plugin')), 'only the Next.js steps are shown');
const toc2 = await tocTexts();
check(toc2.includes('Add the PostCSS plugin') && !toc2.includes('Add the plugin') && toc2.includes('Did it work?'), 'TOC follows the tab and keeps shared sections (' + toc2.join(', ') + ')');
// keyboard: arrow right moves to React Native
await page.focus('#tab-nextjs');
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(150);
check(page.url().endsWith('?tab=react-native') && (await page.evaluate(() => document.activeElement.id)) === 'tab-react-native', 'arrow key moves to the next setup');
// remembered: visiting /installation again opens React Native
await page.goto(base + '/installation', { waitUntil: 'networkidle' });
check(!!(await page.$('#rn-babel')), 'the chosen setup is remembered on the next visit');
await page.screenshot({ path: shots + '/installation-rn-dark.png' });
// steps are numbered
const nums = await page.$$eval('[role="tabpanel"] > ol > li > a[aria-label^="Step"]', (as) => as.map((a) => a.textContent));
check(nums.join('') === '1234', 'React Native steps are numbered 1-4 (' + nums.join(',') + ')');
// the tab bar stays visible while reading the steps
await page.evaluate(() => document.getElementById('rn-use').scrollIntoView());
// wait until the scroll reveal's rise is over (0.8s), not a fixed time
await page.waitForTimeout(100);
await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'), null, { timeout: 5000 });
const bar = await page.$eval('[role="tablist"][aria-label="Choose your setup"]', (el) => Math.round(el.getBoundingClientRect().top));
const step = await page.$eval('#rn-use', (el) => Math.round(el.getBoundingClientRect().top));
check(bar === 56 && step >= 120, 'tab bar sticks under the header and the step shows below it (bar ' + bar + ', step ' + step + ')');
await page.screenshot({ path: shots + '/installation-sticky.png' });
// switching tabs from down the page goes back to the start of the new steps
await page.click('#tab-html');
await page.waitForTimeout(300);
const firstStep = await page.$eval('#html-script', (el) => Math.round(el.getBoundingClientRect().top));
check(firstStep > 100 && firstStep < 400, 'switching while scrolled shows the new first step (top ' + firstStep + ')');
await page.click('#tab-react-native');
await page.waitForTimeout(200);

// TOC scrollspy inside a tab
await page.goto(base + '/installation?tab=nextjs', { waitUntil: 'networkidle' });
await page.evaluate(() => document.getElementById('next-markers').scrollIntoView());
await page.waitForTimeout(300);
{
  const top = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await top.goto(base + '/flexbox', { waitUntil: 'networkidle' });
  const list = top.locator('nav[aria-label="On this page"] a');
  const current = () => top.$eval('nav[aria-label="On this page"] a[aria-current]', (a) => a.textContent);
  check((await list.first().textContent()) === 'Flexbox' && (await current()) === 'Flexbox', '"On this page" starts with the page itself, marked while its introduction is read');
  await list.nth(3).click();
  await top.waitForTimeout(900);
  const away = await top.evaluate(() => scrollY);
  await list.first().click();
  await top.waitForFunction(() => scrollY === 0, null, { timeout: 4000 }).catch(() => {});
  check(away > 300 && (await top.evaluate(() => scrollY)) === 0 && (await current()) === 'Flexbox', 'and that link goes back to the very top');
  await top.close();
}
const activeToc = await page.$eval('nav[aria-label="On this page"] a.text-accent', (a) => a.textContent).catch(() => null);
check(activeToc === 'Mark where the CSS goes', 'TOC marks the section being read (' + activeToc + ')');

// old URLs redirect to the pages that replaced them, keeping a #section
for (const [from, to, h1] of [['/cdn', '/plain-html', 'Plain HTML'], ['/tailwind-differences#values-follow-tailwind-css-v43', '/coming-from-tailwind#values-follow-tailwind-css-v43', 'Coming from Tailwind CSS']]) {
  await page.goto(base + from, { waitUntil: 'networkidle' });
  await page.waitForTimeout(150);
  check(page.url().endsWith(to) && (await page.textContent('main h1')) === h1, from + ' redirects to ' + to);
}
// an address from before every page had its language gets the English page (through the 404
// page, whose 404 status the browser logs as an error: a tab that doesn't count errors)
{
  // old addresses: /en/… and /km/… (the 404 page's script drops the prefix; vercel.json
  // redirects them live), and moved pages (REDIRECTS)
  const fresh = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const old = await fresh.newPage();
  for (const [from, to, h1] of [['/en/colors', '/colors', 'Colors'], ['/km/installation?tab=html#html-script', '/installation?tab=html#html-script', 'Installation'], ['/cdn', '/plain-html', 'Plain HTML'], ['/en', '/', null], ['/en/playground', '/playground', null]]) {
    await old.goto(base + from, { waitUntil: 'networkidle' });
    await old.waitForTimeout(150);
    check(old.url() === base + to && (h1 === null || (await old.textContent('main h1')) === h1), from + ' (an old address) goes to ' + to);
  }
  await fresh.close();
}
// a deep link into another tab opens that tab at the heading
await page.goto(base + '/installation?tab=nextjs#next-groups', { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
const dl = await page.$eval('#next-groups', (el) => Math.round(el.getBoundingClientRect().top));
check(dl >= 125 && dl <= 145, 'deep link into a tab lands below the sticky tab bar (top ' + dl + ')');
// search finds a heading inside a tab and opens that tab
await page.goto(base + '/installation?tab=vite', { waitUntil: 'networkidle' });
await page.keyboard.press('Control+k');
await page.waitForSelector('[role="dialog"] input');
await page.keyboard.type('babel plugin');
await page.waitForTimeout(100);
await page.keyboard.press('Enter');
await page.waitForTimeout(500);
check(page.url().includes('tab=react-native') && !!(await page.$('#rn-babel')), 'search result inside a tab opens that tab (' + page.url().replace(base, '') + ')');
await page.goto(base + '/installation', { waitUntil: 'networkidle' });

// search: Ctrl+K, type, Enter
await page.keyboard.press('Control+k');
await page.waitForSelector('[role="dialog"] input');
await page.keyboard.type('safelist');
await page.waitForTimeout(100);
const hits = await page.$$eval('[role="option"]', (els) => els.map((e) => e.textContent));
check(hits.length > 0, 'search finds results for "safelist" (' + hits.length + ')');
await page.screenshot({ path: shots + '/search.png' });
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
check(!(await page.$('[role="dialog"]')) && page.url().includes('safelist'), 'Enter opens the result (' + page.url().replace(base, '') + ')');

// client-side navigation via sidebar keeps the SPA (no full reload)
await page.evaluate(() => (window.__spa = 1));
if (!(await page.isVisible('aside a[href="/variants"]'))) await page.click('aside nav button:has-text("Variants")');
await page.click('aside a[href="/variants"]');
await page.waitForFunction(() => location.pathname === '/variants' && document.querySelector('main h1')?.textContent === 'Variants', null, { timeout: 5000 }).catch(() => {});
check((await page.evaluate(() => window.__spa)) === 1 && page.url().endsWith('/variants'), 'sidebar navigates without a reload');
check((await page.textContent('main h1')) === 'Variants', 'variants page rendered');

// live previews are styled: their classes are safelisted into kbach.css (kb() covers anything newer)
await page.waitForFunction(() => { const b = document.querySelector('main button.bg-indigo-7'); return b && getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)'; }, null, { timeout: 10000 });
const btnBg = await page.evaluate(() => {
  const b = document.querySelector('main button.bg-indigo-7');
  return b && getComputedStyle(b).backgroundColor;
});
check(btnBg === 'rgb(67, 56, 202)', 'preview button has its dark color (' + btnBg + ')');
// runtime rules from previews (".grid") must not beat kbach.css's lg:hidden
const chrome = await page.evaluate(() => ({
  menu: getComputedStyle(document.querySelector('button[aria-label="Open navigation"]')).display,
  pages: getComputedStyle([...document.querySelectorAll('main button')].find((x) => x.textContent === 'All pages')).display,
}));
check(chrome.menu === 'none' && chrome.pages === 'none', 'the phone’s and the tablet’s menu buttons stay hidden on desktop after the engine loads (' + JSON.stringify(chrome) + ')');
const surface = await page.goto(base + '/theme-colors', { waitUntil: 'networkidle' }).then(() =>
  page.waitForFunction(() => {
    const el = document.querySelector('main [data-preview-canvas] .bg-card');
    return el && getComputedStyle(el).backgroundColor;
  }).then((h) => h.jsonValue()),
);
check(!/255, 255, 255/.test(surface), 'a color with a light and a dark value shows the dark one (' + surface + ')');
await page.goto(base + '/group-peer-has', { waitUntil: 'networkidle' });
// peer switch toggles
const knob = page.locator('main label:has(input.peer) span').first();
const before = await knob.evaluate((el) => getComputedStyle(el).backgroundColor);
await page.locator('main label:has(input.peer)').first().click();
await page.waitForTimeout(400); // transition-colors runs 150ms
const after = await knob.evaluate((el) => getComputedStyle(el).backgroundColor);
check(before !== after, 'peer-checked switch changes color (' + before + ' -> ' + after + ')');
await page.locator('main #switch').scrollIntoViewIfNeeded();
await page.screenshot({ path: shots + '/group-peer-has-dark.png' });

// a preview: the result, and its code under it, cut short when it's long
const canvasBox = page.locator('main [data-preview-canvas]').first();
const ex = canvasBox.locator('xpath=..');
check((await canvasBox.isVisible()) && (await ex.locator('pre').isVisible()) && (await ex.locator('pre').textContent()).includes('<'), 'a preview shows the result, and its code under it');
await page.goto(base + '/sizing', { waitUntil: 'networkidle' });
check((await page.locator('main [data-preview] mark').allTextContents()).slice(0, 3).join() === 'w-32,w-1/2,w-full', 'the classes an example is about are marked in its code');
await page.goto(base + '/flexbox', { waitUntil: 'networkidle' });
const long = page.locator('main [data-preview]', { hasText: 'justify-between' });
const fold = long.locator('button[aria-expanded]');
const codeHeight = () => long.locator('pre').evaluate((el) => el.parentElement.clientHeight);
const cut = await codeHeight();
await fold.click();
check(cut <= 240 && (await codeHeight()) > 260 && (await fold.textContent()) === 'Show less code', 'long code starts cut short, and a button shows it all (' + cut + 'px, then ' + (await codeHeight()) + 'px)');
const short = page.locator('main [data-preview]', { hasText: 'self-stretch' });
await page.setViewportSize({ width: 390, height: 844 });
const cutOnPhone = await short.locator('button[aria-expanded]').isVisible();
await page.setViewportSize({ width: 1440, height: 900 });
check(cutOnPhone && !(await short.locator('button[aria-expanded]').isVisible()), 'middling code is cut short on a phone only');

// utility reference: tables are made by the engine, with Kbach's default theme
const openTables = async () => {
  for (const more of await page.$$('main [data-class-table] button:has-text("Show all")')) await more.click();
};
await page.goto(base + '/spacing', { waitUntil: 'networkidle' });
await openTables();
await page.waitForFunction(() => [...document.querySelectorAll('main [data-class-table] td')].some((t) => t.textContent === 'p-4'), null, { timeout: 15000 });
const p4 = await page.evaluate(() => [...document.querySelectorAll('main [data-class-table] td')].find((t) => t.textContent === 'p-4').nextElementSibling.textContent);
check(p4 === 'padding: 16px;', 'the reference table gives p-4 its real CSS (' + p4 + ')');
await page.goto(base + '/effects', { waitUntil: 'networkidle' });
await openTables();
await page.waitForFunction(() => [...document.querySelectorAll('main [data-class-table] td')].some((t) => t.textContent === 'shadow-lg'), null, { timeout: 15000 });
const lg = await page.evaluate(() => [...document.querySelectorAll('main [data-class-table] td')].find((t) => t.textContent === 'shadow-lg').nextElementSibling.textContent);
check(lg === 'box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);', 'composed utilities show their effective CSS (' + lg + ')');
await page.goto(base + '/typography', { waitUntil: 'networkidle' });
await openTables();
await page.waitForFunction(() => [...document.querySelectorAll('main [data-class-table] td')].some((t) => t.textContent === 'font-sans'), null, { timeout: 15000 });
const sans = await page.evaluate(() => [...document.querySelectorAll('main [data-class-table] td')].find((t) => t.textContent === 'font-sans').nextElementSibling.textContent);
check(sans.startsWith('font-family: ui-sans-serif'), 'tables use the default theme, not this site\'s fonts (' + sans.slice(0, 40) + '…)');

// the bar under the header, where there's no room for "On this page" beside the text
{
  const small = await browser.newPage({ viewport: { width: 390, height: 800 } });
  await small.goto(base + '/sizing#height', { waitUntil: 'networkidle' });
  await small.waitForTimeout(400);
  const bar = small.locator('[data-page-bar] button[aria-controls="on-this-page"]');
  check(/Height$/.test(await bar.textContent()), 'a phone: the bar names the section being read (' + (await bar.textContent()) + ')');
  await bar.click();
  await small.locator('#on-this-page a[href="#size"]').click();
  await small.waitForTimeout(1200);
  const at = await small.$eval('#size', (el) => Math.round(el.getBoundingClientRect().top));
  check(at >= 110 && at <= 140 && !(await small.$('#on-this-page')), 'its list goes to a section, clear of the bar, and closes (' + at + 'px)');
  await small.close();
}

// a section that moved to another page
await page.goto(base + '/flexbox-grid#fit', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
check(page.url().endsWith('/grid#fit') && (await page.textContent('main h1')) === 'Grid', 'an old #section goes to the page that has it now (' + page.url().replace(base, '') + ')');
// the same from a page that still exists
await page.goto(base + '/installation#html-config', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
check(page.url().endsWith('/plain-html#your-colors-and-settings'), 'a section that left the installation page is found on Plain HTML (' + page.url().replace(base, '') + ')');

// the version menu
await page.goto(base + '/sizing', { waitUntil: 'networkidle' });
await page.click('header button[aria-label^="Version "]');
const versions = await page.waitForSelector('ul[aria-label="Versions"] a').then(() => page.$$eval('ul[aria-label="Versions"] a', (as) => as.map((a) => a.getAttribute('href') + (a.getAttribute('aria-current') ? '*' : ''))));
check(versions[0] === '/sizing*', 'the version menu lists the newest docs first, on the same page (' + versions.join(', ') + ')');
await page.keyboard.press('Escape');
check((await page.evaluate(() => document.activeElement.getAttribute('aria-label')))?.startsWith('Version '), 'Escape closes it and gives the focus back');

// sidebar: open a section, and the active link stays in view after Next
await page.goto(base + '/troubleshooting', { waitUntil: 'networkidle' });
const sideLink = async () => page.$eval('aside nav[aria-label="Documentation"] a[aria-current="page"]', (a) => {
  let box = a.parentElement;
  while (box && !/(auto|scroll)/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
  const r = a.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  return r.top >= b.top && r.bottom <= b.bottom;
});
await page.setViewportSize({ width: 1440, height: 520 });
await page.goto(base + '/introduction', { waitUntil: 'networkidle' });
for (let k = 0; k < 6; k++) {
  await page.click('nav[aria-label="Previous and next page"] a:has-text("Next")');
  await page.waitForTimeout(250);
}
check(await sideLink(), 'after six Nexts the active sidebar link is in view (' + page.url().replace(base, '') + ')');
await page.setViewportSize({ width: 1440, height: 900 });
const section = page.locator('aside nav[aria-label="Documentation"] button[aria-expanded]').nth(3);
const closed = await section.getAttribute('aria-expanded');
await section.click();
const opened = await section.getAttribute('aria-expanded');
await page.reload({ waitUntil: 'networkidle' });
const stillOpen = await page.locator('aside nav[aria-label="Documentation"] button[aria-expanded]').nth(3).getAttribute('aria-expanded');
check(closed === 'false' && opened === 'true' && stillOpen === 'true', 'the other sections start closed; one that is opened stays open after a reload');
await page.locator('aside nav[aria-label="Documentation"] button[aria-expanded]').nth(3).click();

// tables: code stays on one line; scrollbars use the theme
await page.goto(base + '/react-api', { waitUntil: 'networkidle' });
const ws = await page.$eval('main table code', (c) => getComputedStyle(c).whiteSpace);
check(ws === 'nowrap', 'code in a table does not wrap (' + ws + ')');
const sc = await page.evaluate(() => getComputedStyle(document.body).scrollbarColor);
check(/rgb/.test(sc), 'scrollbars use the theme colors (' + sc + ')');

// colors page: palette swatches + copy
await page.goto(base + '/colors', { waitUntil: 'networkidle' });
const swatches = await page.$$('button[aria-label^="Copy bg-"]');
check(swatches.length === 26 * 12, 'palette has 312 swatches (' + swatches.length + ')');
await swatches[5].click();
check((await page.evaluate(() => navigator.clipboard.readText())) === 'bg-gray-6', 'swatch copies its class');
// the "Copied" label sits on the swatch clicked (it was a line under the whole table, out of
// view), and the table's scroller doesn't clip it: not on the top row, not at the right edge
const copiedLabel = (i) =>
  page.evaluate((i) => {
    const btn = document.querySelectorAll('button[aria-label^="Copy bg-"]')[i];
    const label = [...btn.querySelectorAll('span')].find((s) => s.textContent.startsWith('Copied'));
    if (!label) return null;
    const scroller = btn.closest('.overflow-x-auto').getBoundingClientRect();
    const l = label.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    return { text: label.textContent.trim(), above: l.bottom <= b.top + 1 && b.top - l.bottom < 12, inside: l.top >= scroller.top && l.right <= scroller.right + 0.5 && l.left >= scroller.left - 0.5 };
  }, i);
let lbl = await copiedLabel(5);
check(lbl?.text === 'Copied bg-gray-6' && lbl.above && lbl.inside, 'the swatch shows "Copied bg-gray-6" right above it ' + JSON.stringify(lbl));
await swatches[11].click();
lbl = await copiedLabel(11);
check(lbl?.text === 'Copied bg-gray-12' && lbl.inside, 'at the right edge too, inside the table ' + JSON.stringify(lbl));
await page.waitForTimeout(1600);
check((await copiedLabel(11)) === null, 'and it goes away after a moment');
await page.screenshot({ path: shots + '/colors-dark.png' });

// light screenshots of intro
await page.click('header button[aria-label="Switch between light and dark"]');
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
await page.screenshot({ path: shots + '/intro-light.png' });
await page.screenshot({ path: shots + '/intro-light-full.png', fullPage: true });

// deep link with hash
await page.goto(base + '/dark-mode#avoid-a-flash-on-load', { waitUntil: 'networkidle' });
await page.waitForTimeout(300);
const top = await page.$eval('#avoid-a-flash-on-load', (el) => el.getBoundingClientRect().top);
check(Math.round(top) === 80, 'deep link puts the h2 24px under the 56px header (top ' + Math.round(top) + ')');
// clicking TOC links: each lands under the header, and the TOC marks the one clicked
for (const id of ['the-kbach-object', 'add-a-toggle', 'a-default-mode', 'react-native']) {
  if (!(await page.$('#' + id))) continue;
  await page.click('nav[aria-label="On this page"] a[href="#' + id + '"]');
  // until the smooth scroll has stopped (no move for 200ms, at most 4s), not a fixed wait: a longer
  // page takes longer
  await page.waitForTimeout(300);
  for (let last = -1, still = 0, waited = 0; still < 200 && waited < 4000; waited += 50) {
    const y = await page.evaluate(() => scrollY);
    still = y === last ? still + 50 : 0;
    last = y;
    await page.waitForTimeout(50);
  }
  const r = await page.$eval('#' + id, (el) => ({ top: Math.round(el.getBoundingClientRect().top), text: Math.round(el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).paddingTop)) }));
  const active = await page.$eval('nav[aria-label="On this page"] a.text-accent', (a) => a.getAttribute('href'));
  const atBottom = await page.evaluate(() => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4);
  check((atBottom || (r.text >= 72 && r.text <= 110)) && (atBottom || active === '#' + id), 'TOC link #' + id + ': text at ' + r.text + 'px, active ' + active + (atBottom ? ' (page end)' : ''));
}

// 404
await page.goto(base + '/nope', { waitUntil: 'networkidle' });
check((await page.textContent('main h1')) === 'Page not found', '404 page');
// its robot: it keeps jumping to put the 0 back; a click puts it in for a moment
const robot = page.locator('button[aria-label="Help the robot put the 0 back"]');
const jumping = await page.evaluate(() => document.getAnimations().some((a) => a.animationName === 'nf-jump' && a.playState === 'running'));
await robot.click();
await page.waitForTimeout(600);
const zeroIn = await page.evaluate(() => {
  const zeros = [...document.querySelectorAll('main svg text')].filter((t) => t.textContent === '0');
  const [slot, gold] = zeros.map((z) => z.getBoundingClientRect());
  return Math.abs(slot.top - gold.top) < 2 && Math.abs(slot.left - gold.left) < 2;
});
const saysFixed = (await robot.innerText()).includes('Fixed');
// it stays in, and the robot keeps celebrating
await page.waitForTimeout(4000);
const later = await page.evaluate(() => {
  const zeros = [...document.querySelectorAll('main svg text')].filter((t) => t.textContent === '0');
  const [slot, gold] = zeros.map((z) => z.getBoundingClientRect());
  const running = (name) => document.getAnimations().filter((a) => a.animationName === name && a.playState === 'running').length;
  return { stillIn: Math.abs(slot.top - gold.top) < 2, hop: running('nf-hop'), pop: running('nf-pop'), jump: running('nf-jump') };
});
check(
  jumping && zeroIn && saysFixed && (await robot.innerText()).includes('Fixed') && later.stillIn && later.hop === 1 && later.pop === 4 && later.jump === 0,
  '404: the robot jumps with the 0; a click puts the 0 in its place for good, and it keeps celebrating ' + JSON.stringify({ jumping, zeroIn, saysFixed, later }),
);

// mobile
const m = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'dark', isMobile: true, hasTouch: true });
const mp = await m.newPage();
mp.on('pageerror', (e) => errors.push('mobile pageerror: ' + e.message));
await mp.goto(base + '/variants', { waitUntil: 'networkidle' });
const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
check(overflow <= 0, 'no horizontal page scroll on mobile (' + overflow + 'px)');
check(await mp.evaluate(() => document.documentElement.classList.contains('dark')), 'system dark mode followed on first visit');
await mp.screenshot({ path: shots + '/mobile-variants.png' });
await mp.click('button[aria-label="Open navigation"]');
await mp.waitForTimeout(400);
await mp.screenshot({ path: shots + '/mobile-menu.png' });
await mp.click('[aria-hidden="false"] nav button:has-text("Basics")');
await mp.click('[aria-hidden="false"] a[href="/colors"]');
await mp.waitForTimeout(400);
check(mp.url().endsWith('/colors') && (await mp.evaluate(() => document.body.style.overflow)) === '', 'mobile menu navigates and closes');

check(errors.length === 0, 'no page errors' + (errors.length ? ':\n   ' + errors.join('\n   ') : ''));
await browser.close();
finish();
