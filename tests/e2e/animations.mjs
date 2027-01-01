// The Ready-made animations page, in three browsers: every animation in its galleries starts once
// when it's pointed at (it can't move away from the pointer and start over), really moves, and
// leaves the card as it was; a tap plays it, and starts and stops one that repeats; the first
// example plays when it's seen and again with its button; and scrolled to the end, nothing in the
// scroll example stays half faded.
import { chromium, firefox, webkit } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const URL = 'http://localhost:5176/ready-made-animations';
const LOOPS = ['spin', 'ping', 'pulse', 'bounce', 'float', 'breathe', 'heartbeat', 'wave', 'blink'];

/** Points at one tile and says what its card did. */
const pointAt = async (p, name) => {
  const tile = p.locator(`[data-animation="${name}"]`);
  await tile.scrollIntoViewIfNeeded();
  // its gallery rises in first (scrollReveal.ts): measured before that, the tile would move off the pointer
  await p.waitForFunction((n) => {
    const block = document.querySelector(`[data-animation="${n}"]`).closest('[data-prose] > *');
    // a page whose scripts took over 3s to start drops its mark and just shows everything (RootDocument.tsx)
    const shown = block.hasAttribute('data-revealed') || !document.documentElement.hasAttribute('data-kb-reveal');
    return shown && block.getAnimations().length === 0;
  }, name);
  await tile.evaluate((t) => {
    window.__seen = { starts: 0, ends: 0, looks: new Set() };
    t.addEventListener('animationend', () => window.__seen.ends++);
    // how the card looks at twelve moments, stepped through by hand when it starts: frames counted
    // as they're drawn would say "it doesn't move" on a busy computer
    t.addEventListener('animationstart', () => {
      window.__seen.starts++;
      const card = t.querySelector('span > span > span');
      const running = t.getAnimations({ subtree: true });
      const now = running.map((a) => a.currentTime);
      for (let i = 0; i < 12; i++) {
        running.forEach((a) => {
          const { delay, duration } = a.effect.getComputedTiming();
          a.currentTime = delay + duration * ((i + 0.5) / 12) ** 1.3; // uneven, or a spinning square looks the same each time
        });
        const c = getComputedStyle(card);
        const r = card.getBoundingClientRect();
        window.__seen.looks.add([(+c.opacity).toFixed(2), c.filter, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join());
      }
      running.forEach((a, i) => (a.currentTime = now[i]));
    });
  });
  // at the edge, where a tile that moved would lose the pointer
  const box = await tile.boundingBox();
  await p.mouse.move(box.x + 3, box.y + 30);
  await p.waitForTimeout(LOOPS.includes(name) ? 1100 : 300);
  if (!LOOPS.includes(name)) await p.waitForFunction(() => window.__seen.ends > 0, null, { timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(150);
  const seen = await p.evaluate(() => ({ starts: window.__seen.starts, ends: window.__seen.ends, looks: window.__seen.looks.size }));
  await p.mouse.move(1, 1);
  return seen;
};

const inBrowser = async (type) => {
  const b = await type.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = pageErrors(p);
  await p.goto(URL, { waitUntil: 'networkidle' });
  const names = await p.$$eval('[data-animation]', (t) => t.map((x) => x.dataset.animation));
  const wrong = [];
  for (const name of names) {
    const s = await pointAt(p, name);
    const loop = LOOPS.includes(name);
    if (s.starts !== 1 || (loop ? s.ends !== 0 : s.ends !== 1) || s.looks < (name === 'blink' ? 2 : 5)) wrong.push(name + ' ' + JSON.stringify(s));
  }
  check(names.length === 48 && wrong.length === 0, `${type.name()}: all ${names.length} animations start once when pointed at, move, and end ${wrong.join('; ')}`);
  await p.waitForTimeout(4500); // the slowest loop ends its round, and an exit's card is back
  check((await p.$$eval('[data-animation] [class*="animate-"]', (c) => c.length)) === 0, `${type.name()}: with the pointer gone, every card is still again`);

  // the first example
  const again = p.getByRole('button', { name: 'Play again' });
  await again.scrollIntoViewIfNeeded();
  await p.waitForTimeout(1200);
  await again.click();
  const row = p.locator('[data-preview-canvas]').first().locator('li').last();
  const start = Number(await row.evaluate((e) => getComputedStyle(e).opacity));
  await p.waitForTimeout(1200);
  check(start < 0.5 && (await row.evaluate((e) => getComputedStyle(e).opacity)) === '1', `${type.name()}: Play again plays the first example from the start (${start})`);

  const faded = await p.locator('[data-preview-canvas] .overflow-y-auto').evaluate(async (box) => {
    box.scrollTop = box.scrollHeight;
    await new Promise((r) => setTimeout(r, 900));
    return [...box.querySelectorAll('div')].map((e) => getComputedStyle(e).opacity).filter((o) => o !== '1');
  });
  check(faded.length === 0, `${type.name()}: scrolled to the end, everything shows fully ${faded.join()}`);
  check(errors.length === 0, `${type.name()}: no page errors ${errors.join()}`);
  await b.close();
};
await Promise.all([chromium, firefox, webkit].map(inBrowser));

// a finger, and less motion
{
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await p.goto(URL, { waitUntil: 'networkidle' });
  const playing = (name) => p.locator(`[data-animation="${name}"] [class*="animate-"]`).count();
  await p.tap('[data-animation="spin"]');
  await p.waitForTimeout(300);
  const on = await playing('spin');
  await p.tap('[data-animation="spin"]');
  await p.waitForTimeout(1300);
  check(on === 1 && (await playing('spin')) === 0, 'a tap starts one that repeats, and a second tap stops it');
  await p.tap('[data-animation="shake"]');
  await p.waitForTimeout(900);
  await p.tap('[data-animation="shake"]');
  check((await playing('shake')) === 1, 'a second tap plays one that ended again');
  // the example that plays when it's seen starts as its block is nearly in: earlier nobody sees it, later the block stands there empty
  const seen = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await seen.addInitScript(() =>
    document.addEventListener('animationstart', (e) => {
      const canvas = e.target.closest?.('[data-preview-canvas]');
      if (!canvas?.querySelector('[aria-label="Play again"]') || canvas.querySelector(':scope > .opacity-0')) return;
      const block = canvas.closest('[data-prose] > *');
      (window.__starts ??= []).push({ rising: block.getAnimations().length, opacity: Number(getComputedStyle(block).opacity) });
    }),
  );
  await seen.goto(URL, { waitUntil: 'networkidle' });
  await seen.waitForFunction(() => window.__starts?.length > 0, null, { timeout: 6000 }).catch(() => {});
  const starts = await seen.evaluate(() => window.__starts ?? []);
  check(starts.length > 0 && starts[0].rising === 1 && starts.every((s) => s.opacity > 0.75), 'the first example starts as its block is nearly in, as one movement ' + JSON.stringify(starts.slice(0, 2)));
  await seen.close();
  const calm = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await calm.goto(URL, { waitUntil: 'networkidle' });
  const still = calm.locator('[data-animation="tada"]');
  await still.hover();
  await calm.waitForTimeout(200);
  const hovered = await still.locator('[class*="animate-"]').count();
  await still.click();
  check(hovered === 0 && (await still.locator('[class*="animate-"]').count()) === 1, 'asked for less motion: pointing plays nothing, a click still does');
  await b.close();
}
finish();
