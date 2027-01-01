// Small-screen polish: a class name never breaks across lines on a phone (bg- / blue-6 reads as two
// classes), in inline code and the home page's sentences; and the bar over the
// playground's result is one row at a tablet's width and wider.
import { chromium } from 'playwright';
import { check, finish } from './check.js';
import { menu } from './studio.js';

const U = 'http://localhost:5176';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

/** Elements matching `selector` whose text is drawn on more than one line. */
const split = (selector) =>
  p.$$eval(selector, (els) =>
    els
      .filter((e) => {
        const r = document.createRange();
        r.selectNodeContents(e);
        const tops = new Set([...r.getClientRects()].filter((c) => c.width > 0).map((c) => Math.round(c.top)));
        return tops.size > 1;
      })
      .map((e) => e.textContent),
  );

// --- docs pages: short inline code stays whole; the description's hyphenated words too
for (const page of ['/introduction', '/colors', '/variants', '/spacing', '/quick-start']) {
  await p.goto(U + page, { waitUntil: 'networkidle' });
  const broken = (await split('[data-prose] p code, [data-prose] li code')).filter((t) => t.length <= 24 && !/\s/.test(t));
  check(broken.length === 0, page + ': no short inline code split across lines ' + JSON.stringify(broken.slice(0, 5)));
  const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(over <= 0, page + ': no sideways scroll (' + over + ')');
}
await p.goto(U + '/introduction', { waitUntil: 'networkidle' });
const lead = await split('main h1 ~ p .whitespace-nowrap');
check(lead.length === 0, 'the description keeps its hyphenated words on one line ' + JSON.stringify(lead));

// --- home: the palette sentence's class names are whole
await p.goto(U + '/', { waitUntil: 'networkidle' });
const words = await p.$$eval('main code.whitespace-nowrap', (c) => c.map((x) => x.textContent));
check(words.includes('bg-blue-1') && words.includes('npm run dev') && (await split('main code.whitespace-nowrap')).length === 0, 'the home page’s class names and commands are code, each on one line: ' + words.join(', '));

// --- the playground: the result's bar is one row, with Run in it too
await p.goto(U + '/playground', { waitUntil: 'networkidle' });
const rows = () => p.evaluate(() => new Set([...document.querySelector('section[aria-label="Result"]').firstElementChild.querySelectorAll('button')].filter((x) => x.offsetParent && x.getBoundingClientRect().top < 150).map((x) => { const r = x.getBoundingClientRect(); return Math.round(r.top + r.height / 2); })).size);
for (const width of [900, 1600]) {
  await p.setViewportSize({ width, height: 1000 });
  await p.waitForTimeout(700);
  const plain = await rows();
  await menu(p, 'autorun');
  await p.waitForSelector('section[aria-label="Result"] button[aria-label^="Run"]');
  const withRun = await rows();
  await menu(p, 'autorun');
  check(plain === 1 && withRun === 1, width + 'px: the bar over the result is one row, with Run too (' + plain + ', ' + withRun + ')');
}

await b.close();
finish();
