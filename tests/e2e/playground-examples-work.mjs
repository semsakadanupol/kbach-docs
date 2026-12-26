// Every playground example, in its own kind (HTML, React or React Native): it opens with no
// problems and no console errors, links and buttons lost the browser's own look, and its main
// controls do what they say. Its parts are files of their own (components/, lib/…), so a page
// that draws and works also shows those files load.
import { existsSync, readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import { check, finish } from './check.js';

const BASE = 'http://localhost:5176';
const EXAMPLES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'content', 'playground');
const b = await chromium.launch();

/** Opens an example; returns the canvas frame, what's wrong with it, and a helper. */
async function open(p, id, kind) {
  await p.goto('about:blank');
  await p.goto(BASE + '/playground?work=' + id + '#example=' + id);
  // a desktop: the preview as a 1280px desktop (md, lg and xl all apply); a React Native page on
  // the phone
  const wide = p.viewportSize().width > 1000;
  if (wide) await p.click(`button[aria-label="${kind === 'native' ? 'Phone' : 'Desktop'}"]`);
  const canvas = () => p.frames().find((x) => x !== p.mainFrame() && x.url() === 'about:srcdoc');
  // the page is drawn (React has mounted) and the first checks are in
  for (let i = 0; i < 200; i++) {
    const drawn = await canvas()?.evaluate((react) => (react ? document.getElementById('root')?.children.length : document.querySelector('h1, button, input')) && document.fonts.status === 'loaded', kind !== 'html').catch(() => false);
    if (drawn) break;
    await p.waitForTimeout(100);
  }
  await p.waitForTimeout(1200); // its entrance, and the code's checks
  const f = canvas();
  const shown = (text, exact = false) => f.getByText(text, { exact }).first().isVisible().catch(() => false);
  const errors = async () => p.$eval('button:has-text("Console")', (e) => e.querySelector('.bg-red-6')?.textContent ?? '0');
  const problems = wide ? await p.$eval('section[aria-label="Code"] button[title$="problems"], section[aria-label="Code"] button[title="No problems"]', (e) => e.textContent.replace(/\D+/g, '')) : '00';
  const raw = await f.evaluate(() =>
    // links and buttons still in the browser's own look, where the reset should have taken it off
    [...document.querySelectorAll('a, button')].filter((el) => {
      const c = getComputedStyle(el);
      return (el.tagName === 'A' && c.textDecorationLine === 'underline' && !/underline/.test(el.className)) || (el.tagName === 'BUTTON' && /^rgb\((?:239, 239, 239|240, 240, 240)\)$/.test(c.backgroundColor));
    }).length,
  );
  // as it opened: the example itself, not marked edited (the playground keeps index.html as it is)
  const untouched = !(await p.$('[aria-label="(edited)"]'));
  return { f, shown, errors, problems, raw, untouched };
}

const visible = (f, selector) => f.$$eval(selector, (xs) => xs.filter((x) => x.checkVisibility()).length);

// what to do in each example, and what must happen
const DESKTOP = {
  // HTML
  aurora: async ({ f, shown }) => {
    // the Monthly / Yearly switch is a checkbox; group-has-checked: shows the yearly prices
    const monthly = await shown('$12', true);
    await f.click('label:has-text("Yearly")');
    await f.waitForTimeout(300);
    return monthly && (await shown('$10', true)) && !(await shown('$12', true)) && (await shown('billed yearly'));
  },
  lumen: async ({ f, shown }) => {
    // (a talk's title is on its speaker's card too: the panels tell)
    const panel = (i) => f.isVisible('#day-panel-' + i);
    const first = (await panel(0)) && !(await panel(1));
    await f.click('[role="tab"]:has-text("Fri 15")');
    await f.waitForTimeout(300);
    const second = !(await panel(0)) && (await panel(1)) && (await shown('The quiet interface'));
    // the arrow keys move between the tabs
    await f.press('[role="tab"]:has-text("Fri 15")', 'ArrowRight');
    await f.waitForTimeout(300);
    return first && second && (await f.getAttribute('[role="tab"]:has-text("Sat 16")', 'aria-selected')) === 'true';
  },
  atelier: async ({ f, shown }) => {
    const all = await visible(f, 'project-card');
    await f.click('button[data-kind="houses"]');
    await f.waitForTimeout(800);
    const houses = await visible(f, 'project-card');
    await f.fill('input[name="name"]', 'Ana Lopes');
    await f.fill('input[name="email"]', 'ana@example.com');
    await f.click('button:has-text("Send")');
    await f.waitForTimeout(500);
    return all === 6 && houses === 2 && (await shown("We'll write back"));
  },
  // React
  ledger: async ({ f, shown }) => {
    const rows = await visible(f, 'tbody tr');
    await f.click('[role="tab"]:has-text("pending")');
    await f.waitForTimeout(300);
    const pending = await visible(f, 'tbody tr');
    const year = await shown('$51,550.00');
    await f.click('button:has-text("6M")');
    await f.waitForTimeout(300);
    return rows > pending && pending === 2 && year && !(await shown('$51,550.00'));
  },
  tempo: async ({ f }) => {
    const label = (title) => f.locator(`button[aria-label="Play ${title}"]`).count();
    // the first song plays; Next plays the second (its row's button pauses it now)
    const first = (await label('Afterglow Avenue')) === 0 && (await label('Salt and Static')) === 1;
    await f.click('button[aria-label="Next"]');
    await f.waitForTimeout(300);
    const second = (await label('Afterglow Avenue')) === 1 && (await label('Salt and Static')) === 0;
    await f.click('button[aria-label="Previous"] + button');
    await f.waitForTimeout(300);
    return first && second && (await f.getAttribute('button[aria-label="Previous"] + button', 'aria-label')) === 'Play';
  },
  flow: async ({ f, shown }) => {
    const cards = await visible(f, 'article');
    await f.click('button[aria-pressed]:has-text("bug")');
    await f.waitForTimeout(300);
    const bugs = await visible(f, 'article');
    await f.click('button:has-text("Clear")');
    await f.click('button:has-text("Add a card") >> nth=0');
    await f.fill('textarea[placeholder="What needs doing?"]', 'Ship the beta');
    await f.press('textarea[placeholder="What needs doing?"]', 'Enter');
    await f.waitForTimeout(300);
    return bugs > 0 && bugs < cards && (await shown('Ship the beta')) && (await visible(f, 'article')) === cards + 1;
  },
  // React Native
  stride: async ({ f, shown }) => {
    const steps = await shown('steps', true);
    await f.getByText('calories', { exact: true }).click();
    await f.waitForTimeout(300);
    return steps && (await shown('kcal', true));
  },
  mint: async ({ f, shown }) => {
    await f.getByText('Send', { exact: true }).first().click();
    await f.waitForTimeout(600);
    const sheet = await shown('Send money');
    await f.getByText('4', { exact: true }).last().click();
    await f.getByText('2', { exact: true }).last().click();
    await f.waitForTimeout(200);
    const typed = await shown('Send $42.00 to');
    await f.getByText('Send $42.00 to', { exact: false }).click();
    await f.waitForTimeout(300);
    return sheet && typed && (await shown('$42.00 sent'));
  },
  basil: async ({ f, shown }) => {
    await f.getByText('Bowls', { exact: true }).first().click();
    await f.waitForTimeout(300);
    const bowls = (await shown('Green goddess bowl')) && !(await shown('Spaghetti al pomodoro'));
    await f.getByText('All', { exact: true }).first().click();
    await f.waitForTimeout(300);
    await f.getByText('Spaghetti al pomodoro').last().click();
    await f.waitForTimeout(500);
    const recipe = (await shown('Ingredients', true)) && (await shown('200 g', true));
    // serves 2 → 3: the amounts follow
    await f.locator('[aria-label="More"]').click();
    await f.waitForTimeout(300);
    return bowls && recipe && (await shown('300 g', true));
  },
};

// at a phone's width, where the layout changes
const PHONE = {
  aurora: async ({ f }) => {
    const hidden = !(await f.isVisible('nav[data-links]'));
    await f.click('button[aria-label="Menu"]');
    await f.waitForTimeout(400);
    return hidden && (await f.isVisible('nav[data-links]'));
  },
  ledger: async ({ f }) => {
    // the sidebar is a drawer behind the menu button
    await f.click('button[aria-label="Menu"]');
    await f.waitForTimeout(500);
    return f.getByText('Ledger Pro').isVisible();
  },
};

// the kind of each example, from its folder
const kinds = Object.fromEntries(
  readdirSync(EXAMPLES, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(EXAMPLES, d.name, 'example.json')))
    .map((d) => [d.name, JSON.parse(readFileSync(join(EXAMPLES, d.name, 'example.json'), 'utf8')).kind]),
);
check(Object.keys(kinds).sort().join() === Object.keys(DESKTOP).sort().join(), 'every example is tested here ' + Object.keys(kinds).join(', '));
check(Object.values(kinds).filter((k) => k === 'html').length === 3 && Object.values(kinds).filter((k) => k === 'react').length === 3 && Object.values(kinds).filter((k) => k === 'native').length === 3, 'three examples of each kind ' + JSON.stringify(kinds));

for (const [size, steps] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  // a phone: the playground shows the preview alone, the canvas as wide as the phone
  const ctx = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 2200, height: 1100 } });
  const p = await ctx.newPage();
  for (const [id, run] of Object.entries(steps)) {
    const page = await open(p, id, kinds[id]);
    let ok = false;
    let why = '';
    try {
      ok = await run(page);
    } catch (e) {
      why = ' (' + e.message.split('\n')[0] + ')';
    }
    const errors = await page.errors();
    check(ok && errors === '0' && page.problems === '00' && !page.raw && page.untouched, `${size}, ${id}: opens untouched and clean, and works${why} (problems ${page.problems}, console errors ${errors}, browser-look controls ${page.raw}, untouched ${page.untouched})`);
  }
  await ctx.close();
}

await b.close();
finish();
