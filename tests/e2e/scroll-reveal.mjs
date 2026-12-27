// The scroll reveal (components/scrollReveal.ts): blocks rise in as they reach the screen.
// Every element.animate call is recorded, so the checks know which blocks played.
import { chromium, firefox } from 'playwright';
import { check, finish } from './check.js';

const BASE = 'http://localhost:5176';
const DONE = 1500; // a rise is 0.8s, after at most 150 + 8 × 70ms on load or 4 × 90ms later

const SCREENS = [
  { name: 'phone 390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: 'laptop 1440×900', viewport: { width: 1440, height: 900 } },
  { name: 'tall monitor 2560×1440', viewport: { width: 2560, height: 1440 } },
];
const PAGE = '/variants';

// counts element.animate calls on each element (before the page's own scripts)
const recordAnimations = () => {
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...args) {
    this.__rose = (this.__rose || 0) + 1;
    // whether it moved as it came in (a translate in its keyframes)
    if ([].concat(args[0]).some((k) => k && k.translate && k.translate !== '0 0')) this.__moved = true;
    return animate.apply(this, args);
  };
};
// (in the page) every revealed block: its place on screen, how shown it is, whether it rose
const blocks = () =>
  [...document.querySelectorAll('[data-prose] > *, [data-reveal]')].map((e) => {
    const r = e.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, opacity: Number(getComputedStyle(e).opacity), rose: e.__rose || 0, tag: e.tagName + (e.id ? '#' + e.id : '') };
  });

/** Waits until every rise that has started is over. */
async function settled(p) {
  await p.waitForTimeout(200); // the rises start a moment after a load or a scroll
  await p.waitForFunction(() => [...document.querySelectorAll('[data-prose] > *, [data-reveal]')].every((e) => !e.getAnimations().length), null, { timeout: 5000 });
}

for (const engine of [chromium, firefox]) {
  const b = await engine.launch();
  for (const screen of engine === firefox ? [SCREENS[1]] : SCREENS) {
    const ctx = await b.newContext(screen);
    await ctx.addInitScript(recordAnimations);
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const problems = [];
    await p.goto(BASE + PAGE);
    await settled(p);
    const vh = await p.evaluate(() => innerHeight);
    const first = await p.evaluate(blocks);
    const onLoad = first.filter((k) => k.bottom > 0 && k.top < vh - 1);
    const waiting = first.filter((k) => k.top > vh);
    for (const k of onLoad) if (k.opacity < 0.99 || !k.rose) problems.push(`first screen: ${k.tag} is ${k.opacity.toFixed(2)}, rose ${k.rose}`);
    for (const k of waiting) if (k.opacity !== 0 || k.rose) problems.push(`below the first screen: ${k.tag} is ${k.opacity.toFixed(2)}, rose ${k.rose}`);
    // a screen at a time: what's on screen has played and is shown; what's below never played
    const height = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = vh; y <= height; y += vh) {
      await p.evaluate((y) => window.scrollTo(0, y), y);
      await settled(p);
      for (const k of await p.evaluate(blocks)) {
        if (k.bottom > 0 && k.top < vh - 1 && (k.opacity < 0.99 || !k.rose)) problems.push(`scrolled to ${y}: ${k.tag} is ${k.opacity.toFixed(2)}, rose ${k.rose}`);
        if (k.top > vh && k.rose) problems.push(`scrolled to ${y}: ${k.tag} below the screen played already`);
      }
    }
    for (const k of await p.evaluate(blocks)) if (k.opacity < 0.99) problems.push(`at the bottom: ${k.tag} stays ${k.opacity.toFixed(2)}`);
    check(problems.length === 0, `${engine.name()} ${screen.name}: the first screen rises in on load, the rest only once on screen, nothing left faded` + (problems.length ? '\n     ' + problems.slice(0, 6).join('\n     ') : ''));
    check(onLoad.length > 0 && waiting.length > 0 && errors.length === 0, `${engine.name()} ${screen.name}: ${onLoad.length} blocks rose in on load, ${waiting.length} waited, no page errors ${JSON.stringify(errors)}`);
    await ctx.close();
  }

  // before the page's script runs: the page is marked and its first screen held back: faint at most
  {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    await p.route('**/*.js', (route) => route.abort()); // the page's scripts never run
    await p.goto(BASE + '/variants', { waitUntil: 'domcontentloaded' });
    const held = await p.evaluate(() => ({
      mark: document.documentElement.getAttribute('data-kb-reveal'),
      shown: [...document.querySelectorAll('[data-prose] > *')].filter((e) => e.getBoundingClientRect().top < innerHeight && Number(getComputedStyle(e).opacity) > 0.3 && !e.getAnimations().some((a) => a.playState === 'running')).length,
    }));
    // ... and if the reveal never takes over, everything shows after 3s
    await p.waitForTimeout(3300);
    const later = await p.evaluate(() => ({
      mark: document.documentElement.getAttribute('data-kb-reveal'),
      hidden: [...document.querySelectorAll('[data-prose] > *')].filter((e) => getComputedStyle(e).opacity !== '1').length,
      marked: document.querySelectorAll('[data-revealed]').length, // React would report these as a hydration mismatch
    }));
    check(later.marked === 0, `${engine.name()}: before React starts, the reveal leaves the HTML as the server wrote it (${later.marked} blocks marked)`);
    check(held.mark === '' && held.shown === 0 && later.mark === null && later.hidden === 0, `${engine.name()}: before the page runs, the first screen is held back (no flash); without its script, everything shows after 3s ${JSON.stringify({ held, later })}`);
    await p.close();
  }

  // a block reaching the screen plays its rise: moving at first, then fully in, nothing left on it
  {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    await p.goto(BASE + '/variants', { waitUntil: 'networkidle' });
    await p.waitForTimeout(DONE);
    const y = await p.evaluate(() => {
      const el = [...document.querySelectorAll('[data-prose] > p')].find((e) => e.getBoundingClientRect().top > innerHeight + 200);
      el.setAttribute('data-follow', '');
      return Math.round(el.getBoundingClientRect().top + scrollY - innerHeight * 0.5);
    });
    await p.evaluate((y) => window.scrollTo(0, y), y);
    // (blocks that arrive together follow each other, up to 360ms apart: past that, it's moving)
    await p.waitForTimeout(500);
    const moving = await p.evaluate(() => {
      const el = document.querySelector('[data-follow]');
      return { animations: el.getAnimations().length, opacity: Number(getComputedStyle(el).opacity) };
    });
    await p.waitForTimeout(DONE);
    const done = await p.evaluate(() => {
      const el = document.querySelector('[data-follow]');
      return { animations: el.getAnimations().length, opacity: Number(getComputedStyle(el).opacity), style: el.getAttribute('style') };
    });
    check(
      moving.animations === 1 && moving.opacity > 0 && moving.opacity < 0.95 && done.animations === 0 && done.opacity === 1 && !done.style,
      `${engine.name()}: a block reaching the screen rises in, then nothing is left on it ${JSON.stringify({ moving, done })}`,
    );
    await p.close();
  }

  // another page by a sidebar link (it starts over: its first screen rises, the rest waits), then a far #section jump
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(recordAnimations);
    const p = await ctx.newPage();
    await p.goto(BASE + '/variants', { waitUntil: 'networkidle' });
    await p.locator('aside nav button:has-text("Basics")').click();
    await p.locator('aside a[href="/colors"]').first().click();
    await p.waitForURL('**/colors');
    await p.waitForTimeout(DONE);
    const all = await p.evaluate(blocks);
    const onScreen = all.filter((k) => k.bottom > 0 && k.top < 900 - 1);
    const waiting = all.filter((k) => k.top > 900 && k.opacity === 0 && !k.rose).length;
    check(onScreen.length > 0 && onScreen.every((k) => k.opacity > 0.99 && k.rose) && waiting > 0, `${engine.name()}: after a link to another page, its first screen rises in and the rest waits (${onScreen.length} rose, ${waiting} waiting)`);
    const last = p.locator('nav[aria-label] a[href^="#"]').last();
    const id = (await last.getAttribute('href')).slice(1);
    await last.click();
    await p.waitForTimeout(DONE + 300);
    const target = await p.evaluate((id) => {
      const h = document.getElementById(id);
      const r = h.getBoundingClientRect();
      return { top: Math.round(r.top), opacity: Number(getComputedStyle(h).opacity) };
    }, id);
    const shown = (await p.evaluate(blocks)).filter((k) => k.bottom > 0 && k.top < 900 - 1);
    check(target.opacity > 0.99 && target.top >= 0 && target.top < 200 && shown.every((k) => k.opacity > 0.99), `${engine.name()}: the table of contents' last link (#${id}) lands on a visible section ${JSON.stringify(target)}`);
    await ctx.close();
  }

  // a page opened at a #heading: its first screen fades in where it is, so the heading lands
  // where the link points (rising 40px would leave it 40px too high)
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(recordAnimations);
    const p = await ctx.newPage();
    await p.goto(BASE + '/dark-mode#avoid-a-flash-on-load', { waitUntil: 'networkidle' });
    await p.waitForTimeout(DONE + 300);
    const r = await p.evaluate(() => {
      const onScreen = [...document.querySelectorAll('[data-prose] > *')].filter((e) => e.__rose);
      return { top: Math.round(document.getElementById('avoid-a-flash-on-load').getBoundingClientRect().top), faded: onScreen.length, moved: onScreen.filter((e) => e.__moved).length };
    });
    check(r.top === 80 && r.faded > 0 && r.moved === 0, `${engine.name()}: opened at a #heading, the first screen fades in without moving and the heading lands under the header ${JSON.stringify(r)}`);
    await ctx.close();
  }

  // reduced motion: nothing hidden, nothing plays
  const rm = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  await rm.addInitScript(recordAnimations);
  const still = await rm.newPage();
  await still.goto(BASE + '/variants', { waitUntil: 'networkidle' });
  await still.waitForTimeout(500);
  const all = await still.evaluate(blocks);
  check(all.every((k) => k.opacity > 0.99 && !k.rose), `${engine.name()}: with reduced motion nothing is hidden and nothing plays (${all.filter((k) => k.opacity < 0.99).length} hidden)`);
  await rm.close();
  await b.close();
}
// The icons page: its tiles rise in on load and as they're scrolled to, and never while someone searches.
{
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.addInitScript(recordAnimations);
  await p.goto(BASE + '/kbach-icons', { waitUntil: 'networkidle' });
  await settled(p);
  const tiles = () => p.$$eval('main li:has(button)', (els) => els.map((e) => ({ top: e.getBoundingClientRect().top, bottom: e.getBoundingClientRect().bottom, opacity: Number(getComputedStyle(e).opacity), rose: e.__rose || 0, tile: e.dataset.reveal === 'tile' })).filter((t) => t.tile));
  const first = (await tiles()).filter((t) => t.top >= 0 && t.bottom < 900);
  const below = (await tiles()).filter((t) => t.top > 1200);
  check(first.length > 10 && first.every((t) => t.opacity === 1), 'icons: every tile on the first screen is shown (' + first.length + ')');
  check(below.length > 50 && below.every((t) => t.opacity === 0), 'icons: the ones further down wait (' + below.length + ')');
  await p.mouse.move(700, 600);
  await p.mouse.wheel(0, 1200);
  await p.waitForTimeout(600);
  await settled(p);
  const next = (await tiles()).filter((t) => t.top >= 0 && t.bottom < 900);
  check(next.length > 10 && next.every((t) => t.opacity === 1) && next.some((t) => t.rose > 0), 'icons: scrolled to, they rise in (' + next.filter((t) => t.rose).length + ' of ' + next.length + ')');
  await p.fill('input[type="search"], main input', 'arrow');
  await p.waitForTimeout(300);
  const found = await p.$$eval('main section li', (els) => els.map((e) => ({ o: getComputedStyle(e).opacity, moving: e.getAnimations().length })));
  check(found.length > 3 && found.every((f) => f.o === '1' && !f.moving), 'icons: what a search finds is there at once (' + found.length + ')');
  await b.close();
}

finish();
