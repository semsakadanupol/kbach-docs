// Kbach's icons (kbach-icons), in real Chromium:
//
// - the Icons page: it says how to set them up and use them, lists no icons (Kbach icons, linked
//   once, has them), and its examples' <kb-icon> draw (Preview defines the element)
// - its brand logos: the examples' <kb-brand> draw, in full color where the brand has it; the
//   site serves kb-brands.js
// - every example draws its icons in the playground: React's <Icon> (kbach-icons/react), React
//   Native's on the phone build through the react-native-svg stand-in, and a plain page's
//   <kb-icon> from the package's CDN script, which the preview loads from this site
// - an icon's classes size and color it in each kind, and fill-current makes it solid
import { join } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1400, height: 950 } });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
const p = await ctx.newPage();
const errors = pageErrors(p);

// --- the Icons page: how to set them up and use them; the icons themselves are at /kbach-icons
await p.goto(BASE + '/icons', { waitUntil: 'networkidle' });
const main = p.locator('main');
check((await main.getByRole('searchbox').count()) === 0 && (await main.locator('ul button:has(svg)').count()) === 0, 'it lists no icons: no gallery, no search');
const browser = main.locator('a[href="/kbach-icons"]:not(footer a)');
check((await browser.count()) === 1, 'it links to Kbach icons, once (' + (await browser.count()) + ')');
const sections = await main.locator('h2').allInnerTexts();
check(['Set it up', 'Three looks', 'Animations', 'When it plays', 'Brand logos'].every((h) => sections.some((t) => t.startsWith(h))), 'it says how to set them up and use them (' + sections.join(', ') + ')');
// (an example's icons are drawn as it comes near the screen)
check((await p.locator('kb-later-icon, kb-later-brand').count()) > 0, 'the examples far below the screen wait to draw their icons');
for (const example of await main.locator('[data-preview]').all()) await example.scrollIntoViewIfNeeded();
await p.waitForFunction(() => !document.querySelector('kb-later-icon, kb-later-brand') && [...document.querySelectorAll('kb-icon, kb-brand')].every((el) => el.querySelector('svg')));
const preview = await p.evaluate(() =>
  [...document.querySelectorAll('kb-icon')].map((el) => ({ drawn: !!el.querySelector('svg path'), w: el.offsetWidth, variant: el.getAttribute('variant'), water: el.getAttribute('animate') === 'fill', filled: [...el.querySelectorAll('svg path')].some((x) => !x.closest('mask') && !x.matches('.kb-star') && getComputedStyle(x).fill !== 'none') })),
);
check(preview.length >= 12 && preview.every((i) => i.drawn), "the page's examples draw their <kb-icon> (" + preview.length + ')');
check(preview.every((i) => [16, 20, 24, 28, 32].includes(i.w)), 'size-4 to size-8 size them (' + [...new Set(preview.map((i) => i.w))].join(', ') + ')');
check(preview.filter((i) => !i.water).every((i) => i.filled === (i.variant === 'solid' || i.variant === 'duotone')), 'solid and duotone fill an icon in, and outline is lines');

// --- the morph example: a click bends one icon into the other, and leaves the new one drawn
const theme = main.getByRole('button', { name: 'Theme' });
await theme.scrollIntoViewIfNeeded();
await theme.click();
check((await theme.locator('[data-kb-morph]').count()) === 1, 'a new name grows out of the old icon');
await p.waitForTimeout(800);
check((await theme.locator('[data-kb-morph]').count()) === 0 && (await theme.locator('path').count()) === 1, 'and ends as the new icon: the moon');

// --- the brand logos' examples on the same page
const brandPreview = await p.evaluate(() =>
  [...document.querySelectorAll('kb-brand')].map((el) => ({ name: el.getAttribute('name'), variant: el.getAttribute('variant'), drawn: !!el.querySelector('svg path'), w: el.offsetWidth, fills: [...el.querySelectorAll('svg path')].map((x) => getComputedStyle(x).fill), color: getComputedStyle(el).color })),
);
check(brandPreview.length >= 9 && brandPreview.every((i) => i.drawn && i.w === (/-bank$|^(bakong|khqr|truemoney)$/.test(i.name) ? 40 : 28)), "the examples draw their <kb-brand>, sized by size-7 and size-10 (" + brandPreview.length + ')');
const look = (name, variant) => brandPreview.find((i) => i.name === name && i.variant === variant);
const insta = look('instagram', 'brand');
check(!!insta && /^url\("#kb-brand\d+-0"\)$/.test(insta.fills[0]), 'Instagram draws in its gradient, with ids of its own (' + insta?.fills[0] + ')');
const google = look('google', 'brand');
check(!!google && ['rgb(66, 133, 244)', 'rgb(52, 168, 83)', 'rgb(251, 188, 5)', 'rgb(235, 67, 53)'].every((c) => google.fills.includes(c)), 'Google in its four colors (' + google?.fills.join(' ') + ')');
const mono = brandPreview.find((i) => i.variant === null);
check(!!mono && mono.fills[0] === mono.color, 'mono takes the text color (' + mono?.fills[0] + ')');
const served = await p.evaluate(async () => {
  const s = document.createElement('script');
  s.src = '/kbach/kb-brands.js';
  document.head.append(s);
  await new Promise((r) => (s.onload = r));
  return window.KbachBrands.names.length;
});
check(served >= 80, 'the site serves kb-brands.js, which lists the logos (' + served + ')');

// --- one CDN tag draws the icons and the logos: it gets the logos' file by itself, only for a page with one
await Promise.all([chromium, firefox, webkit].map(async (type) => {
  const browser = type === chromium ? b : await type.launch();
  const page = await browser.newPage();
  // (the logos' file: Safari may ask for the tag's own twice)
  const asked = [];
  await page.route('https://cdn.jsdelivr.net/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.includes('brands')) asked.push(path);
    const file = { '/npm/kbach-icons@beta': 'kb-icons.js', '/npm/kbach-icons@beta/dist/kb-brands.js': 'kb-brands.js' }[path];
    return file ? route.fulfill({ path: join(import.meta.dirname, '../../public/kbach', file), contentType: 'text/javascript' }) : route.abort();
  });
  const tag = '<!doctype html><script src="https://cdn.jsdelivr.net/npm/kbach-icons@beta"></script>';
  await page.setContent(tag + '<kb-icon name="home"></kb-icon>');
  await page.waitForTimeout(300);
  check(asked.length === 0 && (await page.locator('kb-icon path').count()) > 0, type.name() + ': a page with icons only doesn’t load the logos ' + asked);
  asked.length = 0;
  await page.goto('about:blank');
  await page.setContent(tag + '<kb-icon name="home"></kb-icon><kb-brand name="github"></kb-brand><kb-brand name="google" variant="brand"></kb-brand>');
  const drawn = await page.waitForFunction(() => [...document.querySelectorAll('kb-icon, kb-brand')].every((el) => el.querySelector('svg path')), null, { timeout: 5000 }).then(() => true, () => false);
  check(drawn && asked.length === 1, type.name() + ': the same tag draws icons and logos, the logos’ file loaded once ' + asked);
  await page.evaluate(() => (document.body.insertAdjacentHTML('beforeend', '<kb-brand name="youtube" id="late"></kb-brand>')));
  check((await page.locator('#late path').count()) > 0 && asked.length === 1, type.name() + ': a logo added later draws at once');
  await (type === chromium ? page : browser).close();
}));

// --- every example's icons, in the playground
const frame = () => p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
const inCanvas = async (fn, arg) => {
  for (let i = 0; i < 80; i++) {
    try {
      return await frame().evaluate(fn, arg);
    } catch {
      await p.waitForTimeout(100);
    }
  }
};
async function open(id, kind) {
  await p.goto('about:blank');
  await p.goto(BASE + '/playground?icons=' + id + kind + '#example=' + id + '&mode=' + kind, { waitUntil: 'networkidle' });
  await p.waitForSelector('iframe[title="Playground canvas"]');
  await inCanvas(() => document.fonts.ready.then(() => true));
  await p.waitForTimeout(1500);
}
/** The canvas's icons: every svg drawing one of the set's paths (the paths come from the page). */
const icons = (paths) =>
  inCanvas((paths) => {
    const known = new Set(paths);
    return [...document.querySelectorAll('svg')]
      .filter((svg) => svg.querySelector('path') && known.has(svg.querySelector('path').getAttribute('d')))
      .map((svg) => {
        const r = svg.getBoundingClientRect();
        const host = svg.parentElement.tagName === 'KB-ICON' ? svg.parentElement : svg;
        // (its own size: a design may tilt or scale what it draws)
        const { width, height } = getComputedStyle(svg);
        return { w: Math.round(parseFloat(width)), h: Math.round(parseFloat(height)), color: getComputedStyle(svg).stroke, kb: host !== svg, shown: r.width > 0 };
      });
  }, paths);
// the set itself, from the CDN script this site serves (still on the Icons page)
const PATHS = await p.evaluate(async () => {
  const s = document.createElement('script');
  s.src = '/kbach/kb-icons.js';
  document.head.append(s);
  await new Promise((r) => (s.onload = r));
  const el = document.createElement('kb-icon');
  document.body.append(el);
  const out = window.KbachIcons.names.map((name) => (el.setAttribute('name', name), el.querySelector('path').getAttribute('d')));
  el.remove();
  return out;
});
check(PATHS.length >= 100, 'the CDN script this site serves lists the set (' + PATHS.length + ')');

// (one design in each kind: playground-examples-work.mjs opens every one)
const EXAMPLES = { atelier: 'html', ledger: 'react', tempo: 'native' };
for (const [id, kind] of Object.entries(EXAMPLES)) {
  await open(id, kind);
  const drawn = (await icons(PATHS)) ?? [];
  const shown = drawn.filter((i) => i.shown);
  check(shown.length >= 3, id + ': draws its icons (' + shown.length + ')');
  check(shown.every((i) => i.w >= 10 && i.w <= 40 && i.w === i.h), id + ': its classes size them, square (' + [...new Set(shown.map((i) => i.w + '×' + i.h))].join(' ') + ')');
  check(shown.every((i) => i.color !== 'none' && i.color !== ''), id + ': each one has a stroke color');
  if (kind === 'html') check(drawn.every((i) => i.kb), id + ': they are <kb-icon> elements');
}

// a solid icon: Tempo's play button fills in
await open('tempo', 'react');
const fills = await inCanvas(() => ({ play: getComputedStyle(document.querySelector('button[aria-label="Play"] path, button[aria-label="Pause"] path')).fill }));
check(fills?.play && fills.play !== 'none', 'tempo: fill-current fills the play button (' + fills?.play + ')');

// the phone build's moving parts, in the preview: they move, and as text DOM svg understands
const code = (t) => Buffer.from(t, 'utf-8').toString('base64url');
const moving = `import { View } from 'react-native';
import { Icon } from 'kbach-icons/react-native';

export default function App() {
  return (
    <View className="flex-row gap-4 p-10">
      <Icon name="clock" animate="auto" className="size-10" />
      <Icon name="heart" variant="solid" animate="fill" repeat className="size-10" />
    </View>
  );
}
`;
await p.goto('about:blank');
await p.goto(BASE + '/playground?moving#code=' + code('<!doctype html>\n<html lang="en">\n  <body>\n    <div id="root"></div>\n  </body>\n</html>\n') + '&js=' + code(moving) + '&mode=native', { waitUntil: 'networkidle' });
const transforms = () => inCanvas(() => [...document.querySelectorAll('svg [transform]')].map((n) => n.getAttribute('transform')));
await p.waitForFunction(() => document.querySelector('iframe[title="Playground canvas"]')).catch(() => {});
let first = [];
for (let i = 0; i < 40 && !first?.length; i++) {
  first = await transforms();
  await p.waitForTimeout(150);
}
await p.waitForTimeout(400);
const later = await transforms();
check(first.length >= 3 && [...first, ...later].every((t) => /^matrix\((-?[\d.e-]+ ){5}-?[\d.e-]+\)$/.test(t)), 'React Native: moving parts get a transform the browser reads (' + first.length + ', ' + first[0] + ')');
check(later.some((t, k) => t !== first[k]), 'React Native: and they move');

check(errors.length === 0, 'no page errors (' + errors.join(' | ') + ')');
await b.close();
finish();
