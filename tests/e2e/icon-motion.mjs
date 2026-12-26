// The site's own icons (lib/iconMotion.ts) in real Chromium: one round of an icon's own motion on
// hover, keyboard focus and a tap, and when a callout or the home page's icons scroll into view;
// the motions fetched only then; nothing with reduced motion.
import { chromium, devices } from 'playwright';
import { check, finish, siteErrors } from './check.js';
import { SITE_ICONS } from '../../src/components/siteIcons.generated.ts';
import { SITE_MOTIONS } from '../../src/components/siteMotions.generated.ts';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const lacks = Object.keys(SITE_ICONS).filter((n) => !SITE_MOTIONS[n]?.includes('kb-own-' + n));
check(lacks.length === 0, 'every icon the site uses has its motion' + (lacks.length ? ': not ' + lacks.join(', ') : ''));

/** What an icon is doing. */
const doing = (svg) =>
  svg.evaluate((n) => {
    const own = n.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation);
    return { plays: n.hasAttribute('data-playing'), moves: own.length, rounds: [...new Set(own.map((a) => a.effect.getTiming().iterations))].join() };
  });
/** Waits until the icon plays, and says how. */
async function playing(svg) {
  const node = await svg.elementHandle();
  const ok = await svg.page().waitForFunction((n) => n.hasAttribute('data-kb-own') || (n.dataset.icon === 'logo' && n.hasAttribute('data-playing')), node, { timeout: 4000 }).then(() => true, () => false);
  return { ok, ...(await doing(svg)) };
}
const rests = async (svg) => svg.page().waitForFunction((n) => !n.hasAttribute('data-playing') && !n.hasAttribute('data-kb-own') && !n.style.getPropertyValue('--kb-icon-repeat'), await svg.elementHandle(), { timeout: 6000 }).then(() => true, () => false);

const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
const errors = siteErrors(p);
let fetched = 0;
p.on('response', async (r) => {
  if (r.url().endsWith('.js') && (await r.text().catch(() => '')).includes('kb-own-alert-triangle')) fetched++;
});

// --- the home page
await p.goto(BASE + '/', { waitUntil: 'networkidle' });
check(fetched === 0, 'opening the home page fetches no motions');
const glass = p.locator('header button[aria-label="Search the docs"] svg');
await p.getByRole('button', { name: 'Search the docs' }).first().hover();
let now = await playing(glass);
check(now.ok && now.moves > 0 && now.rounds === '1', 'hovering search plays its glass, one round (' + JSON.stringify(now) + ')');
check(fetched === 1, 'and that fetches the motions (' + fetched + ')');
await p.mouse.move(5, 500);
check((await doing(glass)).plays, 'the pointer leaving lets the round finish');
check(await rests(glass), 'then the icon rests, with nothing left on it');
await p.getByRole('link', { name: 'Kbach on GitHub' }).first().focus();
await p.keyboard.press('Shift+Tab');
now = await playing(p.locator('header button[aria-label^="Switch"] svg').first());
check(now.ok, 'the keyboard reaching a button plays its icon');

const row = p.locator('[data-icon-row]').nth(1);
await row.scrollIntoViewIfNeeded();
await p.evaluate(() => window.scrollBy({ top: 300, behavior: 'instant' }));
now = await playing(row.locator('svg').nth(2));
check(now.ok && now.rounds === '1', 'the home page’s icons play as they come into view (' + JSON.stringify(now) + ')');
check(await rests(row.locator('svg').last()), 'once');
await row.locator('a').hover();
check((await playing(row.locator('svg').first())).ok, 'and again when their line is hovered');
await p.locator('[data-icon-row]').nth(3).locator('a').hover();
check((await playing(p.locator('[data-icon-row]').nth(3).locator('svg').first())).ok, 'a logo pops');

// --- a docs page
await p.goto(BASE + '/installation', { waitUntil: 'networkidle' });
const callout = p.locator('[data-icon-view] > svg').first();
await callout.scrollIntoViewIfNeeded();
await p.evaluate(() => window.scrollBy({ top: 250, behavior: 'instant' }));
check((await playing(callout)).ok, 'a callout’s icon plays as it comes into view');
const copy = p.locator('main button[aria-label="Copy code"]:visible').first();
await copy.click();
now = await playing(p.locator('main button[aria-label="Copied"] svg').first());
check(now.ok, 'the tick draws itself after a copy');

// --- a phone: a tap, and the menu's icons
const phone = await b.newContext({ ...devices['iPhone 13'] });
const q = await phone.newPage();
const phoneErrors = siteErrors(q);
await q.goto(BASE + '/', { waitUntil: 'networkidle' });
await q.locator('header button[aria-label="Open navigation"]').tap();
check((await playing(q.locator('nav[aria-label="Site"]:visible svg').first())).ok, 'on a phone the menu’s icons play as it opens');

// --- less motion
const calm = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const c = await calm.newPage();
await c.goto(BASE + '/', { waitUntil: 'networkidle' });
await c.getByRole('button', { name: 'Search the docs' }).first().hover();
await c.locator('[data-icon-row]').first().scrollIntoViewIfNeeded();
await c.waitForTimeout(1200);
check((await c.locator('[data-playing], [data-kb-own]').count()) === 0, 'with reduced motion nothing plays');

check(errors.length === 0 && phoneErrors.length === 0, 'no page errors (' + [...errors, ...phoneErrors].join(' | ') + ')');
await b.close();
finish();
