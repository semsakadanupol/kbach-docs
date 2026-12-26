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
  // (what a row scrolls or a box cuts off doesn't count: only what makes the page scroll sideways)
  const wider = await f.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  // as it opened: the example itself, not marked edited (the playground keeps index.html as it is)
  const untouched = !(await p.$('[aria-label="(edited)"]'));
  return { f, shown, errors, problems, raw, untouched, wider };
}

const visible = (f, selector) => f.$$eval(selector, (xs) => xs.filter((x) => x.checkVisibility()).length);
const text = (f, t, exact = true) => f.getByText(t, { exact });
const wait = (f, ms = 300) => f.waitForTimeout(ms);

// what to do in each example, and what must happen: once for the web kinds, whose pages work the
// same way, and once for React Native
const WEB = {
  aurora: async ({ f, shown }) => {
    // the Monthly / Yearly switch is a checkbox
    const monthly = await shown('$12', true);
    await f.click('label:has-text("Yearly")');
    await wait(f);
    return monthly && (await shown('$10', true)) && !(await shown('$12', true)) && (await visible(f, 'details')) === 3;
  },
  lumen: async ({ f }) => {
    const selected = (day) => f.getAttribute(`[role="tab"]:has-text("${day}")`, 'aria-selected');
    // (a talk's title is on its speaker's card too: only the open panel counts)
    const has = (title) => f.locator('[role="tabpanel"]:visible').getByText(title).count();
    const first = (await has('Letters that move')) === 1 && (await has('The quiet interface')) === 0;
    await f.click('[role="tab"]:has-text("Fri 15")');
    await wait(f);
    const second = (await has('Letters that move')) === 0 && (await has('The quiet interface')) === 1;
    // the arrow keys move between the tabs
    await f.press('[role="tab"]:has-text("Fri 15")', 'ArrowRight');
    await wait(f);
    return first && second && (await selected('Sat 16')) === 'true' && (await visible(f, '#speakers h3')) === 6;
  },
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
    const chart = await f.locator('svg.touch-none').boundingBox();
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
  flow: async ({ f, shown }) => {
    const card = '[draggable="true"]';
    const cards = await visible(f, card);
    await f.click('button[aria-pressed]:has-text("bug")');
    await wait(f);
    const bugs = await visible(f, card);
    await f.click('button:has-text("Clear")');
    await f.click('button:has-text("Add a card") >> nth=0');
    await f.locator('textarea:visible').fill('Ship the <b>beta</b>');
    await f.locator('textarea:visible').press('Enter');
    await wait(f);
    // what was typed is text, never HTML
    const added = (await shown('Ship the <b>beta</b>')) && (await visible(f, card)) === cards + 1;
    // a card dragged onto another column's cards moves there
    const column = (t) => f.evaluate((t) => [...document.querySelectorAll('[draggable="true"]')].find((c) => c.textContent.includes(t)).closest('section, board-column').querySelector('h2').textContent, t);
    const was = await column('New pricing page');
    await f.locator(card, { hasText: 'New pricing page' }).dragTo(f.locator(card, { hasText: 'Onboarding checklist' }));
    await wait(f, 500);
    return cards === 10 && bugs === 2 && added && was === 'In progress' && (await column('New pricing page')) === 'In review';
  },
  stride: async ({ f, shown }) => {
    const steps = await shown('steps', true);
    await f.click('button:has-text("calories")');
    await f.click('button[aria-label^="Mon"]');
    await wait(f);
    const picked = (await f.getAttribute('button[aria-label^="Mon"]', 'aria-pressed')) === 'true' && (await text(f, 'Mon').first().isVisible());
    await f.click('nav button[aria-label="Progress"]');
    return steps && picked && (await f.getAttribute('nav button[aria-label="Progress"]', 'aria-current')) === 'page';
  },
  mint: async ({ f, shown }) => {
    await f.getByRole('button', { name: 'Send', exact: true }).click();
    await wait(f, 600);
    const sheet = await shown('Send money');
    await f.locator('[role="dialog"]').getByRole('button', { name: '4', exact: true }).click();
    await f.locator('[role="dialog"]').getByRole('button', { name: '2', exact: true }).click();
    const typed = await shown('Send $42.00 to');
    await f.getByText('Send $42.00 to').click();
    await wait(f);
    const sent = await shown('$42.00 sent');
    // then it closes itself
    await wait(f, 2200);
    return sheet && typed && sent && !(await f.locator('[role="dialog"]:visible').count());
  },
  basil: async ({ f, shown }) => {
    await f.click('button:text-is("Bowls")');
    await wait(f);
    const bowls = (await shown('Green goddess bowl')) && !(await shown('Spaghetti al pomodoro'));
    await f.click('button:text-is("All")');
    await wait(f);
    await text(f, 'Spaghetti al pomodoro').last().click();
    await wait(f, 500);
    const recipe = (await shown('Ingredients', true)) && (await shown('200 g', true));
    // serves 2 → 3: the amounts follow
    await f.click('button[aria-label="More"]');
    await wait(f);
    const three = await shown('300 g', true);
    await f.click('button[aria-label="Back"]');
    await wait(f, 500);
    return bowls && recipe && three && (await shown('What are we cooking tonight?'));
  },
};

const NATIVE = {
  aurora: async ({ f, shown }) => {
    const monthly = await shown('$12', true);
    await f.click('[role="switch"]');
    await wait(f);
    const yearly = (await shown('$10', true)) && !(await shown('$12', true));
    // a question unfolds, and the open one folds
    await text(f, 'What happens if I stop paying?').click();
    await wait(f);
    return monthly && yearly && (await shown('Nothing is lost.')) && !(await shown('No. It suggests a sentence'));
  },
  lumen: async ({ f, shown }) => {
    await text(f, 'Fri 15').click();
    await wait(f);
    const friday = await shown('Design systems at 1,000 people');
    await f.click('[aria-label="Choose Online"]');
    await wait(f);
    return friday && (await f.locator('[aria-label="Chosen: Online"]').count()) === 1;
  },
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
    // the small player opens the whole one; a tap in the middle of the bar goes there; it closes
    await f.click('[aria-label="Open the player: Salt and Static"]');
    await wait(f, 700);
    const open = await shown('The Lighthouse Club · Coastal', true);
    await f.click('[aria-label="Seek"]');
    await wait(f);
    const half = await shown('1:33', true) || (await shown('1:34', true));
    await f.click('[aria-label="Close the player"]');
    await wait(f, 700);
    return open && half && !(await shown('The Lighthouse Club · Coastal', true));
  },
  flow: async ({ f, shown }) => {
    // hold a card, carry it to the next lane, let go
    const lane = (id) => text(f, id).first().boundingBox();
    const mouse = f.page().mouse;
    const from = await text(f, 'Press kit and launch post').boundingBox();
    const to = await lane('In progress');
    await mouse.move(from.x + 10, from.y + 5);
    await mouse.down();
    await wait(f, 600);
    await mouse.move(to.x - 20, from.y + 20, { steps: 4 });
    await mouse.move(to.x + 10, from.y + 20, { steps: 4 });
    await wait(f, 200);
    await mouse.up();
    await wait(f, 800);
    const all = await f.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const pricing = /Backlog 2/.test(all) && /In progress 4/.test(all);
    // (a mouse at the screen's side brings the next lane in; the first one's form is used either way)
    await text(f, 'Add a card').first().click();
    await f.fill('input[placeholder="What needs doing?"]', 'Ship the beta');
    await text(f, 'Add card').click();
    await wait(f);
    return pricing && (await shown('Ship the beta', true));
  },
  stride: async ({ f, shown }) => {
    const steps = await shown('steps', true);
    await text(f, 'calories').click();
    await wait(f);
    return steps && (await shown('kcal', true));
  },
  mint: async ({ f, shown }) => {
    await text(f, 'Send').first().click();
    await wait(f, 600);
    const sheet = await shown('Send money');
    await f.click('[aria-label="4"]');
    await f.click('[aria-label="2"]');
    await wait(f, 200);
    const typed = await shown('Send $42.00 to');
    await text(f, 'Send $42.00 to', false).click();
    await wait(f);
    return sheet && typed && (await shown('$42.00 sent'));
  },
  basil: async ({ f, shown }) => {
    await text(f, 'Bowls').first().click();
    await wait(f);
    const bowls = (await shown('Green goddess bowl')) && !(await shown('Spaghetti al pomodoro'));
    await text(f, 'All').first().click();
    await wait(f);
    await f.getByText('Spaghetti al pomodoro').last().click();
    await wait(f, 500);
    const recipe = (await shown('Ingredients', true)) && (await shown('200 g', true));
    // serves 2 → 3: the amounts follow
    await f.locator('[aria-label="More"]').click();
    await wait(f);
    return bowls && recipe && (await shown('300 g', true));
  },
};

// at a phone's width, where the web layouts change
const PHONE = {
  aurora: async ({ f }) => {
    // the links fold into a menu
    const links = () => visible(f, 'header nav a');
    const hidden = (await links()) === 0;
    await f.click('button[aria-label="Menu"]');
    await wait(f, 400);
    return hidden && (await links()) === 4;
  },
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
  ...Object.fromEntries(['lumen', 'atelier', 'tempo', 'flow', 'stride', 'mint', 'basil'].map((id) => [id, async ({ f }) => (await visible(f, 'h1')) === 1])),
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
