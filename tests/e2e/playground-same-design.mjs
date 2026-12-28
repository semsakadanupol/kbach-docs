// A design is the same in HTML, React and React Native: every word on the screen is in the same
// place in all three, on a phone, a tablet and a wide screen, for a finger. Also with what opens
// over it: Ledger's and Tempo's menus (a drawer on a narrow screen, beside the page on a wide
// one) and Tempo's whole player.
//
//   node run.mjs playground-same-design     (SHOTS=1 saves the pictures in shots/same-design)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const BASE = process.env.BASE ?? 'http://localhost:5176';
const KINDS = ['html', 'react', 'native'];
const WIDTHS = [360, 390, 820, 1280];
const HEIGHT = { atelier: 6600, ledger: 2600, tempo: 1000 };
// on each once it's drawn
const START = { atelier: 'See the work', ledger: 'Transactions', tempo: 'Tidal' };
// how far apart a word may be, in pixels: a font's line is a pixel or two off here and there
const NEAR = 10;
let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};

/** Every word that shows, with its place. */
const words = () => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const el = node.parentElement;
    if (!el || /^(SCRIPT|STYLE|TITLE)$/i.test(el.tagName) || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const upper = getComputedStyle(el).textTransform;
    for (const m of node.data.matchAll(/[^\s\u00a0]+/g)) {
      const range = new Range();
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const r = range.getBoundingClientRect();
      // (a drawer that's away is past the edge; the clock of what's playing moves by itself)
      if (el.closest('[inert]') || r.width < 2 || r.right <= 0 || r.left >= innerWidth || r.top >= innerHeight || /^-?(\d:\d\d)?$/.test(m[0])) continue;
      const word = (upper === 'none' ? m[0] : m[0].toLowerCase()).replace('’', "'");
      const y = (r.top + r.bottom) / 2;
      const last = out.at(-1);
      // (React writes {n}% as two pieces of text: one word)
      if (last && Math.abs(last.right - r.left) < 1 && Math.abs(last.y - y) < 1) Object.assign(last, { word: last.word + word, right: r.right });
      else out.push({ word, x: r.left, right: r.right, y });
    }
  }
  return out;
};

/** The words of one with no such word at the same place in the other. */
const missing = (one, other) =>
  one.filter((a) => !other.some((b) => a.word.toLowerCase() === b.word.toLowerCase() && Math.abs(a.x - b.x) <= NEAR && Math.abs(a.y - b.y) <= NEAR));

const browser = await chromium.launch();

/** A kind's own page, as the playground makes it, with no device round it. */
async function pageOf(design, kind) {
  const p = await (await browser.newContext({ viewport: { width: 1500, height: 950 }, reducedMotion: 'reduce' })).newPage();
  await p.goto(BASE + '/playground#example=' + design + '&mode=' + kind, { waitUntil: 'networkidle' });
  const canvas = p.locator('iframe[title="Playground canvas"]');
  const inside = p.frameLocator('iframe[title="Playground canvas"]');
  await inside.getByText(START[design]).first().waitFor();
  await p.waitForTimeout(1500);
  const html = (await canvas.getAttribute('srcdoc')).replace(/ data-device="[^"]*"/, '');
  // (the playground sends the last of the styles once the page runs)
  const css = await inside.locator('body').evaluate(() => document.getElementById('kb-css')?.textContent ?? '');
  await p.context().close();
  return { html, css };
}

async function open(id, { html, css }, width, height) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: true, isMobile: true });
  const p = await context.newPage();
  await p.route(BASE + '/one-design', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
  await p.goto(BASE + '/one-design', { waitUntil: 'networkidle' });
  await p.evaluate((text) => {
    const style = document.getElementById('kb-css');
    if (style && text) style.textContent = text;
  }, css);
  await p.getByText(START[id]).first().waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  return p;
}

const tap = async (p, label) => {
  await p.locator(`[aria-label="${label}"]:visible`).first().click();
  await p.waitForTimeout(700);
};

async function compare(name, pages) {
  if (process.env.SHOTS) {
    mkdirSync('shots/same-design', { recursive: true });
    await Promise.all(KINDS.map((k, i) => pages[i].screenshot({ path: `shots/same-design/${name.replace(/\W+/g, '-')}-${k}.png` })));
  }
  const [html, ...others] = await Promise.all(pages.map((p) => p.evaluate(words)));
  others.forEach((other, i) => {
    const off = [...missing(html, other).map((w) => ({ ...w, only: 'html' })), ...missing(other, html).map((w) => ({ ...w, only: KINDS[i + 1] }))];
    check(html.length > 15 && off.length === 0, `${name}: ${KINDS[i + 1]} has the same ${html.length} words as html, in the same places` + (off.length ? ' (' + off.length + ' off: ' + off.slice(0, 10).map((w) => `${w.word} ${w.only} ${Math.round(w.x)},${Math.round(w.y)}`).join('; ') + ')' : ''));
  });
}

async function design(id) {
  const docs = await Promise.all(KINDS.map((k) => pageOf(id, k)));
  for (const width of WIDTHS) {
    const pages = await Promise.all(docs.map((d) => open(id, d, width, HEIGHT[id])));
    await compare(`${id} at ${width}`, pages);
    if (id !== 'atelier') {
      const menus = await Promise.all(pages.map((p) => p.locator('[aria-label="Menu"]:visible').count()));
      const beside = await Promise.all(pages.map((p) => p.getByText(id === 'tempo' ? 'Golden Hour' : 'Analytics').first().evaluate((el) => el.checkVisibility({ visibilityProperty: true }) && el.getBoundingClientRect().left >= 0).catch(() => false)));
      check(menus.every((n) => n === (width < 1024 ? 1 : 0)) && beside.every((b) => b === width >= 1024), `${id} at ${width}: the menu is ${width < 1024 ? 'behind its button' : 'beside the page, with no button'} in all three (${menus}; ${beside})`);
      if (width < 1024) {
        await Promise.all(pages.map((p) => tap(p, 'Menu')));
        await compare(`${id} at ${width}, menu open`, pages);
        // a tap beside it closes it
        await Promise.all(pages.map((p) => p.mouse.click(width - 12, 300)));
        await Promise.all(pages.map((p) => p.waitForTimeout(700)));
        const away = await Promise.all(pages.map((p) => p.evaluate((text) => [...document.querySelectorAll('*')].filter((el) => el.childElementCount === 0 && el.textContent.trim() === text).every((el) => !el.checkVisibility({ visibilityProperty: true }) || el.getBoundingClientRect().right <= 0), id === 'tempo' ? 'Golden Hour' : 'Analytics')));
        check(away.every(Boolean), `${id} at ${width}: a tap beside the menu closes it in all three (${away})`);
      }
    }
    if (id === 'tempo' && width < 768) {
      await Promise.all(pages.map((p) => tap(p, 'Open the player')));
      await compare(`${id} at ${width}, player open`, pages);
      await Promise.all(pages.map((p) => tap(p, 'Close the player')));
      await compare(`${id} at ${width}, player closed again`, pages);
    }
    await Promise.all(pages.map((p) => p.context().close()));
  }
}

// (ONLY=ledger: one design)
for (const id of ['atelier', 'ledger', 'tempo']) if (!process.env.ONLY || id === process.env.ONLY) await design(id);
await browser.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
