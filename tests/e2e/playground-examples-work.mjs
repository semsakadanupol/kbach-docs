// Every playground example in each of its kinds (HTML, React, React Native): it opens with no
// problems and no console errors, links and buttons lost the browser's own look, nothing reaches past
// the page's sides, and its main controls do what they say. Its parts are files of their own
// (components/, lib/…), so a page that draws and works also shows those files load.
//
//   node run.mjs playground-examples-work     (EXAMPLE=ledger, or ledger/native: only those)
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import { listExamples } from '../../scripts/example-folder.cjs';
import { check, finish } from './check.js';

const BASE = 'http://localhost:5176';
const EXAMPLES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'content', 'playground');
const b = await chromium.launch();

/** Opens an example; returns the canvas frame, what's wrong with it, and a helper. */
async function open(p, id, kind) {
  await p.goto('about:blank');
  await p.goto(BASE + '/playground?work=' + id + kind + '#example=' + id + '&mode=' + kind);
  // a desktop: the preview as a 1280px desktop (md, lg and xl all apply); a React Native page on
  // the phone
  const wide = p.viewportSize().width > 1000;
  if (wide) await p.click(`[aria-label="Size"] button:text-is("${kind === 'native' ? 'Phone' : 'Desktop'}")`);
  const canvas = () => p.frames().find((x) => x !== p.mainFrame() && x.url() === 'about:srcdoc');
  // the page is drawn (React has mounted) and the first checks are in
  for (let i = 0; i < 200; i++) {
    const drawn = await canvas()?.evaluate((react) => (react ? document.getElementById('root')?.children.length : document.querySelector('h1, button, input')) && document.fonts.status === 'loaded', kind !== 'html').catch(() => false);
    if (drawn) break;
    await p.waitForTimeout(100);
  }
  await p.waitForTimeout(1200); // its entrance, and the code's checks
  const f = canvas();
  const shown = (text, exact = false) => f.getByText(text, { exact }).filter({ visible: true }).first().isVisible().catch(() => false);
  const errors = async () => p.$eval('button:has-text("Console")', (e) => e.querySelector('.bg-red-6')?.textContent ?? '0');
  const problems = wide ? (await p.isVisible('section[aria-label="Code"] :text-is("No problems")')) ? '00' : await p.$eval('section[aria-label="Code"] > div:last-of-type', (e) => e.textContent) : '00';
  const raw = await f.evaluate(() =>
    // links and buttons still in the browser's own look, where the reset should have taken it off
    [...document.querySelectorAll('a, button')].filter((el) => {
      const c = getComputedStyle(el);
      return (el.tagName === 'A' && c.textDecorationLine === 'underline' && !/underline/.test(el.className)) || (el.tagName === 'BUTTON' && /^rgb\((?:239, 239, 239|240, 240, 240)\)$/.test(c.backgroundColor));
    }).length,
  );
  // (what a row scrolls or a box cuts off doesn't count: only what makes the page scroll sideways)
  const wider = await f.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  // (and no error screen over it)
  const broken = await p.locator('section[aria-label="Error"]').count();
  // as it opened: the example itself, not marked edited (the playground keeps index.html as it is)
  const untouched = !broken && !(await p.$('[aria-label="(edited)"]'));
  return { f, shown, errors, problems, raw, untouched, wider };
}

const visible = (f, selector) => f.$$eval(selector, (xs) => xs.filter((x) => x.checkVisibility()).length);
const text = (f, t, exact = true) => f.getByText(t, { exact });
/** `ms`, then until the page has stopped changing (2s at most): on a busy computer a fixed wait can be too short. */
const wait = async (f, ms = 300) => {
  await f.waitForTimeout(ms);
  await f.evaluate(
    () =>
      new Promise((done) => {
        const end = setTimeout(done, 2000);
        let quiet = setTimeout(done, 150);
        new MutationObserver(() => {
          clearTimeout(quiet);
          quiet = setTimeout(() => (clearTimeout(end), done()), 150);
        }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
      }),
  );
};

// what to do in each example, and what must happen: once for the web kinds, whose pages work the
// same way, and once for React Native
const WEB = {
  atelier: async ({ f, shown }) => {
    const all = await visible(f, '#work h3');
    await f.click('#work button:text-is("Houses"), #work button:text-is("houses")');
    await wait(f, 800);
    const houses = await visible(f, '#work h3');
    // sending an empty form goes to its first problem; a wrong address says so
    await f.click('button:has-text("Send")');
    const focused = await f.evaluate(() => document.activeElement?.getAttribute('name'));
    await f.fill('input[name="name"]', 'Ana Lopes');
    await f.fill('input[name="email"]', 'ana');
    await f.press('input[name="email"]', 'Tab');
    const wrong = await shown("That doesn't look like an email address.");
    await f.fill('input[name="email"]', 'ana@example.com');
    await f.click('button:has-text("Send")');
    await wait(f, 500);
    return all === 6 && houses === 2 && focused === 'name' && wrong && (await shown("We'll write back"));
  },
  ledger: async ({ f, shown }) => {
    const rows = await visible(f, 'tbody tr');
    await f.click('[role="tab"]:has-text("pending")');
    await wait(f);
    const pending = await visible(f, 'tbody tr');
    const year = await shown('$51,550.00');
    await f.click('button:has-text("6M")');
    await wait(f);
    // the crosshair: the first month's numbers under the pointer
    const chart = await f.locator('svg.touch-pan-y').boundingBox();
    await f.page().mouse.move(chart.x + 4, chart.y + chart.height / 2);
    await wait(f);
    return rows === 7 && pending === 2 && year && !(await shown('$51,550.00')) && (await shown('Jul 2026'));
  },
  tempo: async ({ f }) => {
    const label = (title) => f.locator(`button[aria-label="Play ${title}"]`).count();
    // the first song plays; Next plays the second (its row's button pauses it now)
    const first = (await label('Afterglow Avenue')) === 0 && (await label('Salt and Static')) === 1;
    await f.click('button[aria-label="Next"]');
    await wait(f);
    const second = (await label('Afterglow Avenue')) === 1 && (await label('Salt and Static')) === 0;
    await f.click('button[aria-label="Previous"] + button');
    await wait(f);
    return first && second && (await f.getAttribute('button[aria-label="Previous"] + button', 'aria-label')) === 'Play';
  },
};

const NATIVE = {
  atelier: async ({ f, shown }) => {
    await text(f, 'houses').first().click();
    await wait(f);
    const houses = (await shown('Casa Alba', true)) && (await shown('Stepwell House', true)) && !(await shown('Torre Sul', true));
    await text(f, 'Send').click();
    await wait(f);
    const wrong = (await shown('Tell us what to call you.')) && (await shown("That doesn't look like an email address."));
    await f.fill('input[aria-label="Your name"]', 'Ana Lopes');
    await f.fill('input[aria-label="Email"]', 'ana@example.com');
    await text(f, 'Send').click();
    await wait(f);
    return houses && wrong && (await shown('Thank you'));
  },
  ledger: async ({ f, shown }) => {
    // a tap on the chart reads that month; 6M shortens it
    const chart = f.locator('[aria-label="Income and spending by month"]');
    const { width } = await chart.boundingBox();
    await chart.click({ position: { x: width * 0.02, y: 60 } });
    await wait(f);
    const january = await shown('Jan 2026', true);
    await text(f, '6M').click();
    await wait(f);
    const half = await shown('Dec 2026', true);
    // the drawer opens, and is gone once it has slid away
    await f.click('[aria-label="Menu"]');
    await wait(f, 600);
    const drawer = await shown('Ledger Pro', true);
    await f.click('[aria-label="Close menu"]');
    await wait(f, 700);
    const gone = !(await shown('Ledger Pro', true));
    await text(f, 'pending').first().click();
    await wait(f);
    return january && half && drawer && gone && (await shown('Halcyon Labs', true)) && !(await shown('Mercado Central', true));
  },
  tempo: async ({ f, shown }) => {
    await f.click('[aria-label="Play Salt and Static"]');
    await wait(f);
    // on a phone the small player opens the whole one (a wide screen has all of it in the bar); a
    // tap in the middle of the bar goes there; it closes
    const phone = (await visible(f, '[aria-label="Open the player"]')) === 1;
    if (phone) await f.click('[aria-label="Open the player"]');
    await wait(f, 700);
    const open = (await shown('The Lighthouse Club · Coastal', true)) === phone;
    await f.locator('[aria-label="Seek"]').last().click();
    await wait(f);
    // (it plays on while this looks)
    const half = await shown(/^1:3[3-9]$/);
    if (phone) await f.click('[aria-label="Close the player"]');
    await wait(f, 700);
    return open && half && !(await shown('The Lighthouse Club · Coastal', true));
  },
};

// at a phone's width, where the web layouts change
const PHONE = {
  ledger: async ({ f }) => {
    // the menu is a drawer behind its button; its ✕ closes it, and the page scrolls again
    const left = () => f.$eval('aside', (a) => Math.round(a.getBoundingClientRect().left));
    const locked = () => f.evaluate(() => document.documentElement.style.overflow);
    const before = await left();
    await f.click('button[aria-label="Menu"]');
    await wait(f, 500);
    const open = (await left()) === 0 && (await locked()) === 'hidden';
    await f.click('button[aria-label="Close menu"]');
    await wait(f, 500);
    return before < 0 && open && (await left()) < 0 && (await locked()) === '';
  },
  ...Object.fromEntries(['atelier', 'tempo'].map((id) => [id, async ({ f }) => (await visible(f, 'h1')) === 1])),
};

const examples = listExamples(EXAMPLES);
const kindsOf = {};
for (const { id, kind } of examples) (kindsOf[id] ??= []).push(kind);
check(Object.keys(kindsOf).sort().join() === Object.keys(WEB).sort().join(), 'every design is tested here ' + Object.keys(kindsOf).join(', '));
check(Object.values(kindsOf).every((k) => k.join() === 'html,react,native'), 'each one is made in all three kinds ' + JSON.stringify(kindsOf));

const [onlyId, onlyKind] = (process.env.EXAMPLE ?? '').split('/');
const jobs = [];
for (const { id, kind } of examples) {
  if ((onlyId && id !== onlyId) || (onlyKind && kind !== onlyKind)) continue;
  jobs.push({ size: 'desktop', id, kind, run: (kind === 'native' ? NATIVE : WEB)[id] });
  if (kind !== 'native') jobs.push({ size: 'phone', id, kind, run: PHONE[id] });
}
// three pages at a time
await Promise.all(
  [0, 1, 2].map(async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const { size, id, kind, run } = job;
      // a phone: the playground shows the preview alone, the canvas as wide as the phone
      const ctx = await b.newContext(size === 'phone' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 2200, height: 1100 } });
      const p = await ctx.newPage();
      const page = await open(p, id, kind);
      let ok = false;
      let why = '';
      try {
        ok = await run(page);
      } catch (e) {
        why = ' (' + e.message.split('\n')[0] + ')';
      }
      const errors = await page.errors();
      check(
        ok && errors === '0' && page.problems === '00' && !page.raw && page.untouched && page.wider <= 0,
        `${size}, ${id} in ${kind}: opens untouched and clean, and works${why} (works ${ok}, problems ${page.problems}, console errors ${errors}, browser-look controls ${page.raw}, untouched ${page.untouched}, wider than the page ${page.wider})`,
      );
      await ctx.close();
    }
  }),
);

await b.close();
finish();
