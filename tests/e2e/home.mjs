// The home page (/): what's on it, that what it shows is the engine's real output, that it fits
// every width, and where its links go.
import { chromium, firefox } from 'playwright';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { check, finish } from './check.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
await p.goto(BASE + '/', { waitUntil: 'networkidle' });
await p.waitForTimeout(600);

check((await p.title()).startsWith('Kbach'), 'the home page has its own title (' + (await p.title()) + ')');
const h1 = await p.$eval('h1', (e) => e.textContent);
check(h1.includes('Write a class once'), 'the hero headline: ' + h1);
check((await p.$('aside nav[aria-label="Documentation"]')) === null, 'no docs sidebar on the home page');
const sections = await p.$$eval('main h2', (hs) => hs.map((h) => h.textContent));
check(
  sections.join(' / ') === 'Read a class like a sentence / 26 colors, 12 shades each / Kbach icons / A wrong class gets a name, not a blank space / Three ways in / Everything in the docs',
  'it has its sections: ' + sections.join(' / '),
);

// every class on the page has CSS (a class the engine doesn't know would be bare)
const missing = await p.evaluate(() => {
  const text = [...document.styleSheets].map((s) => {
    try {
      return [...s.cssRules].map((r) => r.cssText).join('\n');
    } catch {
      return '';
    }
  }).join('\n');
  const tokens = new Set([...document.querySelectorAll('main [class]')].flatMap((e) => String(e.className.baseVal ?? e.className).split(/\s+/).filter(Boolean)));
  // (kb-all and kb-i0… mark an icon's parts, for its motion's CSS, which comes only when it plays)
  return [...tokens].filter((t) => !/^kb-(all|i\d+)$/.test(t) && !text.includes('.' + CSS.escape(t)));
});
check(missing.length === 0, 'every class on it has CSS' + (missing.length ? ': missing ' + missing.join(' ') : ''));

// the setup command: Copy copies it
{
  const init = await p.$eval('[data-init]', (c) => c.textContent);
  check(init === 'npx @kbach/cli init', 'the hero gives the setup command (' + init + ')');
  await p.click('[data-init] + button[aria-label="Copy code"]');
  await p.waitForTimeout(200);
  check((await p.evaluate(() => navigator.clipboard.readText())) === init, 'Copy copies it');
}

// What the page shows is real: the class read word by word and the terminal warning are checked
// against the installed engine and build plugin. A page that says what Kbach does must not make it
// up.
{
  const require = createRequire(import.meta.url);
  const engine = require('@kbach/core-engine/node');
  const { defaultTheme } = require('@kbach/react');
  const theme = JSON.stringify(defaultTheme);
  const shown = await p.evaluate(() => ({
    words: [...document.querySelectorAll('[data-word] code')].map((c) => c.textContent),
    terminal: document.querySelector('[data-terminal]').textContent.replace(/\s+/g, ' '),
    swatches: [...document.querySelectorAll('[data-swatch]')].filter((s) => getComputedStyle(s).backgroundColor !== 'rgba(0, 0, 0, 0)').length,
  }));
  // the class read word by word: each word is a class the engine knows
  const unknown = shown.words.filter((w) => !JSON.parse(engine.generate_css(w, theme)).rules.length);
  check(shown.words.length === 6 && unknown.length === 0, 'the class read word by word: six words the engine knows ' + JSON.stringify(shown.words) + (unknown.length ? ' unknown: ' + unknown : ''));
  // the terminal: the build plugin's own wording, and the engine's own suggestion
  // (the built plugin writes the two dashes as escapes: \u2014 and \u2013)
  const source = readFileSync(require.resolve('@kbach/react/vite'), 'utf-8').replace(/\\u2014/g, '—').replace(/\\u2013/g, '–');
  check(
    shown.terminal.includes('Unknown class bg-blue-600 — did you mean bg-blue-7? Kbach color shades run 1–12, not 50–950.') &&
      engine.suggest_class('bg-blue-600', theme) === 'bg-blue-7' &&
      source.includes('"Unknown class"') && source.includes('"— did you mean"') && source.includes('" Kbach color shades run 1–12, not 50–950."'),
    'the terminal shows the plugin’s real warning, with the engine’s real suggestion',
  );
  check(shown.swatches === 26 * 12, 'the palette strip has every family and shade, each with its color (' + shown.swatches + ')');
  // the contents: seven parts, every docs page listed under its part
  const parts = await p.$$eval('[data-part]', (ps) => ps.map((x) => x.querySelectorAll('ul a').length));
  const nav = [...readFileSync(new URL('../../src/lib/docs.ts', import.meta.url), 'utf-8').matchAll(/title: '([^']+)',\s*pages: \[([^\]]*)\]/g)].map((m) => [...m[2].matchAll(/'([^']+)'/g)].length);
  check(JSON.stringify(parts) === JSON.stringify(nav), 'the contents list every part and page of the sidebar ' + JSON.stringify(parts));
}

// the icons: each look and the logos, the package's own drawings and counts, each opening the icons page on it
{
  const require = createRequire(import.meta.url);
  const { iconNames } = require('@kbach/icons');
  const { brandNames } = require('@kbach/icons/brands');
  const t = await ctx.newPage();
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const rows = await t.$$eval('[data-icon-row]', (rs) => rs.map((r) => [r.querySelector('a > span').textContent, r.querySelector('a').getAttribute('href'), r.querySelectorAll('svg').length].join(' ')));
  check(rows.join(', ') === 'Outline /kbach-icons 12, Solid /kbach-icons?look=solid 12, Duotone /kbach-icons?look=duotone 12, Logos /kbach-icons?set=brands 12', 'the icons section shows three looks and the logos: ' + rows.join(', '));
  const says = await t.$eval('section:has([data-icon-row]) p', (e) => e.textContent);
  check(says.includes(iconNames.length + ' icons') && says.includes(brandNames.length + ' brand logos'), 'with the package’s own counts: ' + says);
  const paths = await t.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).map((r) => r.name));
  let carries = 0;
  for (const src of paths) if (src.startsWith(BASE) && (await (await ctx.request.get(src)).text()).includes('alarm-clock')) carries++;
  check(paths.length > 0 && carries === 0, 'the page’s scripts don’t carry the icon set (' + carries + ' of ' + paths.length + ' do)');
  await t.locator('[data-icon-row] a', { hasText: 'Solid' }).click();
  await t.waitForURL(BASE + '/kbach-icons?look=solid');
  check((await t.$eval('h1', (e) => e.textContent)) === 'Kbach icons', 'the Solid line opens Kbach icons on that look');
  const footer = await t.goto(BASE + '/').then(() => t.$$eval('footer a[href="/kbach-icons"]', (as) => as.map((a) => a.textContent)));
  check(footer.join() === 'Kbach icons', 'the footer links to it too');
  await t.close();
}

// every internal link lands on a real page
const links = [...new Set(await p.$$eval('main a[href^="/"]', (as) => as.map((a) => a.getAttribute('href'))))];
const bad = [];
for (const href of links) {
  const r = await ctx.request.get(BASE + href);
  if (!r.ok() || (await r.text()).includes('>Page not found</h1>')) bad.push(href);
}
check(bad.length === 0 && links.length > 20, links.length + ' internal links, all real pages' + (bad.length ? ': broken ' + bad.join(' ') : ''));

// the hero's Get started goes to the introduction, which is a docs page with the sidebar
await p.click('main a:has-text("Get started")');
await p.waitForTimeout(500);
check(new URL(p.url()).pathname === '/introduction' && (await p.$('aside nav[aria-label="Documentation"]')) !== null, 'Get started opens /introduction, with the sidebar');
const crumb = await p.$eval('main article > div:first-child', (e) => e.textContent);
check(crumb.includes('Getting started') && crumb.includes('Introduction'), 'a doc page names its section and page above the title: ' + crumb);

// fits every width, in both themes
for (const [w, scheme] of [[320, 'light'], [768, 'dark'], [1440, 'light']]) {
  const t = await b.newPage({ viewport: { width: w, height: 900 }, colorScheme: scheme });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  await t.waitForTimeout(300);
  const m = await t.evaluate(() => ({
    over: document.documentElement.scrollWidth - innerWidth,
    h1: Math.round(document.querySelector('h1').getBoundingClientRect().right),
    vw: innerWidth,
  }));
  check(m.over <= 0 && m.h1 <= m.vw, w + 'px ' + scheme + ': no sideways scroll ' + JSON.stringify(m));
  if (w === 390 || w === 1440) await t.screenshot({ path: 'shots/home-' + w + '-' + scheme + '.png', fullPage: true });
  await t.close();
}

// dark mode details (each was a reported bug)
{
  const t = await b.newPage({ viewport: { width: 1920, height: 1000 }, colorScheme: 'dark' });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  await t.waitForTimeout(400);
  const d = await t.evaluate(() => {
    const grad = getComputedStyle(document.querySelector('h1 span')).backgroundImage;
    // the top light spans the window, not the 90rem column
    const backdrop = document.querySelector('main').previousElementSibling.getBoundingClientRect();
    return { grad, backdropWidth: Math.round(backdrop.width), vw: innerWidth };
  });
  check(!d.grad.includes('141, 105, 56'), 'the headline gradient has no dark bronze in dark mode');
  check(d.backdropWidth === d.vw, 'the hero light spans the whole 1920px window (' + d.backdropWidth + ')');
  await t.close();
}
// a preview's Code tab wraps long class lists, and is as tall as its code
{
  const t = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await t.goto(BASE + '/variants', { waitUntil: 'networkidle' });
  await t.waitForTimeout(500);
  const box = await t.evaluateHandle(() => [...document.querySelectorAll('[data-preview-canvas]')].find((c) => c.textContent.includes('Odd rows')).parentElement);
  await (await box.$('button[role="tab"]:has-text("Code")')).click();
  await t.waitForTimeout(200);
  const c = await box.evaluate((el) => {
    const pre = el.querySelector('pre');
    const panel = pre.parentElement;
    return { sideways: pre.scrollWidth - pre.clientWidth, gap: Math.round(panel.getBoundingClientRect().bottom - pre.getBoundingClientRect().bottom) };
  });
  check(c.sideways <= 0 && c.gap <= 1, 'the Code tab wraps (no sideways scroll) and has no empty space under the code ' + JSON.stringify(c));
  // like the playground editor: a line breaks only at a space, never inside a class (dark:divide-gray-|9)
  const split = await box.evaluate((el) => [...el.querySelectorAll('pre .whitespace-nowrap')].filter((s) => s.getClientRects().length > 1).map((s) => s.textContent));
  check(split.length === 0, 'no class in the Code tab is split across rows' + (split.length ? ': ' + split.join(' ') : ''));
  await t.close();
}
// the hero has no demo: trying classes is the playground's job
{
  const t = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const hero = await t.evaluate(() => {
    const section = document.querySelector('main section');
    return { demo: !!section.querySelector('[data-demo], [aria-label="Accent"]'), playground: !!section.querySelector('a[href="/playground"]') };
  });
  check(!hero.demo && hero.playground, 'the hero has no demo panel, and links to the playground ' + JSON.stringify(hero));
  await t.close();
}

// docs code blocks follow the theme: paper with deep colors in light, slate in dark
for (const scheme of ['light', 'dark']) {
  const t = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  await t.goto(BASE + '/dark-mode', { waitUntil: 'networkidle' });
  const c = await t.evaluate(() => {
    const g = document.querySelector('main .group\\/code');
    const lum = (rgb) => {
      const [r, g2, b2] = rgb.match(/\d+/g).map(Number);
      return (0.299 * r + 0.587 * g2 + 0.114 * b2) / 255;
    };
    const bg = getComputedStyle(g).backgroundColor;
    const tokens = [...g.querySelectorAll('pre span[class*="text-"]')].map((s) => getComputedStyle(s).color);
    // the darkest-on-light (or lightest-on-dark) contrast between a token and the background
    const worst = Math.min(...tokens.map((tc) => Math.abs(lum(tc) - lum(bg))));
    return { bg, light: lum(bg) > 0.5, worst: Math.round(worst * 100) / 100 };
  });
  check(c.light === (scheme === 'light') && c.worst >= 0.3, scheme + ': code blocks have a ' + scheme + ' background and every token stands out from it ' + JSON.stringify(c));
  await t.close();
}
// the docs' title light fades out inside the column on a phone (no hard edges)
{
  const t = await b.newPage({ viewport: { width: 460, height: 400 }, colorScheme: 'dark' });
  await t.goto(BASE + '/layout', { waitUntil: 'networkidle' });
  const glow = await t.evaluate(() => getComputedStyle(document.querySelector('main#content > div[aria-hidden]')).backgroundImage);
  check(/radial-gradient\(50% 80% at 50% 0%/.test(glow), 'the title light is sized by the column, so it fades out before the edges (' + glow.slice(0, 60) + ')');
  await t.close();
}

// the icon tiles and the logo follow the theme: cream and the light logo in light mode, slate and the dark one in dark mode
for (const scheme of ['light', 'dark']) {
  const t = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const tiles = [];
  for (const path of ['/', '/introduction', '/installation']) {
    await t.goto(BASE + path, { waitUntil: 'networkidle' });
    tiles.push(...(await t.evaluate(() => [...document.querySelectorAll('[class*="dark:bg-logo"]')].filter((e) => e.offsetParent && !e.matches('section')).map((e) => getComputedStyle(e).backgroundColor))));
  }
  const want = scheme === 'light' ? 'rgb(245, 234, 210)' : 'rgb(46, 57, 63)';
  check(tiles.length >= 10 && tiles.every((c) => c === want), scheme + ': all ' + tiles.length + ' icon tiles are ' + (scheme === 'light' ? 'cream' : 'slate') + ' ' + JSON.stringify([...new Set(tiles)]));
  const logos = await t.evaluate(() => [...document.querySelectorAll('img[src*="kbach-logo"]')].filter((i) => getComputedStyle(i).display !== 'none').map((i) => new URL(i.currentSrc || i.src).pathname));
  check(logos.length > 0 && logos.every((src) => src.includes('-light-') === (scheme === 'light')), scheme + ': only the ' + scheme + ' logo shows (' + [...new Set(logos)].join(', ') + ')');
  await t.close();
}

// motion and layout: content that rises in; a bar on page change
{
  // a class never breaks across lines (dark:bg-|gray-10 did on a phone), down to 320px wide
  for (const w of [320, 390]) {
    const small = await b.newPage({ viewport: { width: w, height: 800 } });
    await small.goto(BASE + '/', { waitUntil: 'networkidle' });
    const broken = await small.evaluate(() =>
      [...document.querySelectorAll('[data-word] code')]
        // one line: no taller than 1.6 times its font size (a highlighted md: inside makes two boxes, even on one line)
        .filter((c) => c.getBoundingClientRect().height > parseFloat(getComputedStyle(c).fontSize) * 1.6 || c.getBoundingClientRect().right > c.closest('li').getBoundingClientRect().right + 1)
        .map((c) => c.textContent),
    );
    check(broken.length === 0, w + 'px: every class in "Read a class like a sentence" stays whole, inside its column ' + JSON.stringify(broken));
    await small.close();
  }
  const t = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  await t.waitForTimeout(900);
  // Like a ruler: the header, every section and the footer share their left and right edges; every
  // section after the hero has the same line above it and 96px above and below; side-by-side things
  // line up, and nothing runs past its column.
  const ruler = await t.evaluate(() => {
    const edges = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return [Math.round(r.left + parseFloat(s.paddingLeft)), Math.round(r.right - parseFloat(s.paddingRight))].join('-');
    };
    const sections = [...document.querySelectorAll('main#content section')];
    const rest = sections.slice(1).map((s) => {
      const cs = getComputedStyle(s);
      return cs.paddingTop + '/' + cs.paddingBottom + '/' + cs.borderTopWidth;
    });
    const commands = [...document.querySelectorAll('[data-platform] code')];
    return {
      header: edges(document.querySelector('header > div')),
      sections: [...new Set(sections.map((s) => { const r = s.getBoundingClientRect(); return Math.round(r.left) + '-' + Math.round(r.right); }))],
      footer: edges(document.querySelector('footer')),
      rhythm: [...new Set(rest)],
      heroBottom: getComputedStyle(sections[0]).paddingBottom,
      commandTops: [...new Set(commands.map((c) => Math.round(c.getBoundingClientRect().top)))],
      commandsInside: commands.every((c) => c.getBoundingClientRect().right <= c.closest('[data-platform]').getBoundingClientRect().right + 1),
    };
  });
  check(ruler.sections.length === 1 && ruler.sections[0] === ruler.header && ruler.footer === ruler.header, '1440px: the header, every section and the footer share their edges ' + JSON.stringify(ruler));
  check(ruler.rhythm.length === 1 && ruler.rhythm[0] === '96px/96px/1px' && ruler.heroBottom === '96px', '1440px: every section has the same line and 96px above and below ' + JSON.stringify(ruler.rhythm));
  check(ruler.commandTops.length === 1 && ruler.commandsInside, '1440px: the install commands on one line and inside their columns ' + JSON.stringify(ruler));
  // no <figure> keeps the browser's default 40px side margins (they pushed the hero's diagrams off center)
  const figureMargins = await t.evaluate(() => [...document.querySelectorAll('main figure')].map((f) => getComputedStyle(f).marginLeft + ' ' + getComputedStyle(f).marginRight));
  check(figureMargins.length > 0 && figureMargins.every((m) => m === '0px 0px'), '1440px: no figure margins ' + JSON.stringify(figureMargins));
  // the docs pages and the 404 page start their columns under the header's edges too
  for (const path of ['/installation', '/nope']) {
    const d = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await d.goto(BASE + path, { waitUntil: 'networkidle' });
    const r = await d.evaluate(() => {
      const edges = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return [Math.round(r.left + parseFloat(s.paddingLeft)), Math.round(r.right - parseFloat(s.paddingRight))].join('-');
      };
      // (a docs page's columns are main's parent; the 404 page's are main itself)
      const main = document.querySelector('main#content');
      const frame = main.parentElement.matches('div.mx-auto') ? main.parentElement : main;
      return { header: edges(document.querySelector('header > div')), columns: edges(frame), footer: edges(document.querySelector('footer')) };
    });
    check(r.columns === r.header, '1440px ' + path + ': the page lines up with the header ' + JSON.stringify(r));
    await d.close();
  }
  {
    const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
    // the 404 page has no sidebar: its text and footer are centered under the header
    await page.goto(BASE + '/nope', { waitUntil: 'networkidle' });
    const centered = await page.evaluate(() => {
      const mid = (el) => { const r = el.getBoundingClientRect(); return Math.round(r.left + r.width / 2); };
      return { header: mid(document.querySelector('header > div')), text: mid(document.querySelector('main#content article')), footer: mid(document.querySelector('footer')), sidebar: !!document.querySelector('main#content ~ aside, aside:has(nav[aria-label="Documentation"])') };
    });
    check(Math.abs(centered.text - centered.header) <= 1 && Math.abs(centered.footer - centered.header) <= 1, '1440px: the 404 page’s text and footer are centered under the header, no sidebar ' + JSON.stringify(centered));
    await page.close();
  }
  // below the fold: hidden until scrolled to, then shown
  const before = await t.evaluate(() => {
    const r = [...document.querySelectorAll('[data-reveal]')].find((e) => e.getBoundingClientRect().top > innerHeight + 200);
    return r ? { shown: r.hasAttribute('data-in'), opacity: getComputedStyle(r).opacity } : null;
  });
  check(before && !before.shown && before.opacity === '0', 'content below the fold waits to be scrolled to ' + JSON.stringify(before));
  await t.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await t.waitForTimeout(1200);
  const hidden = await t.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => e.getBoundingClientRect().bottom < innerHeight && getComputedStyle(e).opacity !== '1').length);
  check(hidden === 0, 'after scrolling, everything that was passed is shown (' + hidden + ' still hidden)');
  // the page-change bar: none on the first load, one on a page change
  check((await t.$('.animate-\\[kbd-progress_700ms_cubic-bezier\\(0\\.22\\,1\\,0\\.36\\,1\\)_forwards\\]')) === null, 'no page-change bar on the first load');
  await t.evaluate(() => window.scrollTo(0, 0));
  await t.click('header nav a:has-text("Docs")');
  // (waits for it: the new page arrives a little later when the machine is busy, and the bar comes with it)
  const bar = await t.waitForSelector('div[class*="kbd-progress"]', { timeout: 3000 }).catch(() => null);
  check(bar !== null, 'a page change runs the gold bar across the top');
  await t.close();
}
// less motion: nothing animates, nothing waits to be scrolled to
{
  const ctxR = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const t = await ctxR.newPage();
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const r = await t.evaluate(() => ({
    hidden: [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity !== '1').length,
    animating: [...document.querySelectorAll('[class*="animate-[kbd-"]')].filter((e) => getComputedStyle(e).animationName !== 'none').length,
    h1: getComputedStyle(document.querySelector('h1')).opacity,
  }));
  check(r.hidden === 0 && r.animating === 0 && r.h1 === '1', 'with reduced motion everything shows at once, nothing animates ' + JSON.stringify(r));
  await ctxR.close();
}

// the sidebar: hovering a link nudges its text, not its border (the border is part of the line)
{
  const t = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await t.goto(BASE + '/variants', { waitUntil: 'networkidle' });
  const link = 'aside nav[aria-label="Documentation"] a[href="/colors"]';
  const measure = () =>
    t.evaluate((sel) => {
      const a = document.querySelector(sel);
      const line = a.closest('ul').getBoundingClientRect().left;
      return { border: Math.round(a.getBoundingClientRect().left - line), text: Math.round(a.querySelector('span').getBoundingClientRect().left - line) };
    }, link);
  const rest = await measure();
  await t.hover(link);
  await t.waitForTimeout(400);
  const hover = await measure();
  check(rest.border === 0 && hover.border === 0 && hover.text > rest.text, 'hovering a sidebar link keeps its border on the line and nudges the text ' + JSON.stringify({ rest, hover }));
  await t.close();
}

// the tab icon follows the BROWSER's theme (it sits in the browser's own bar); every logo in the page,
// the navbar's included, and the bar color follow the SITE's. A light browser with Dark picked, and the
// reverse, also after a reload.
for (const [system, pick] of [['light', 'Dark'], ['dark', 'Light']]) {
  const ctxT = await b.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: system });
  const t = await ctxT.newPage();
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const read = () =>
    t.evaluate(() => ({
      header: [...document.querySelectorAll('header img')].filter((i) => getComputedStyle(i).display !== 'none').map((i) => i.getAttribute('src')),
      footer: [...document.querySelectorAll('footer img')].filter((i) => getComputedStyle(i).display !== 'none').map((i) => i.getAttribute('src')),
      // one icon link, set from the browser's theme (Firefox ignores media on icons)
      icons: document.querySelectorAll('link[rel="icon"]').length,
      icon: document.getElementById('kb-icon').getAttribute('href'),
      bar: document.querySelector('meta[name="theme-color"]').getAttribute('content'),
    }));
  const want = {
    header: [pick === 'Dark' ? '/kbach-logo-64.webp' : '/kbach-logo-light-64.webp'],
    // the brand's logo, then the small one in the "Built with" row: both follow the pick
    footer: pick === 'Dark' ? ['/kbach-logo-64.webp', '/kbach-logo-32.webp'] : ['/kbach-logo-light-64.webp', '/kbach-logo-light-32.webp'],
    icons: 1,
    icon: system === 'dark' ? '/kbach-icon-192.png' : '/kbach-icon-light-192.png',
    bar: pick === 'Dark' ? '#1a2125' : '#faf7f0',
  };
  await t.click('header button[aria-label="Switch between light and dark"]');
  await t.waitForTimeout(200);
  const after = await read();
  // (loaded and started: a dark browser's tab icon switches once React runs, IconFollowsBrowser)
  await t.reload({ waitUntil: 'networkidle' });
  const reloaded = await read();
  check(
    JSON.stringify(after) === JSON.stringify(want) && JSON.stringify(reloaded) === JSON.stringify(want),
    system + ' browser, ' + pick + ' picked: the tab icon follows the browser, the navbar and footer logos and the bar color follow the pick ' + JSON.stringify({ after, reloaded }),
  );
  await ctxT.close();
}

// System (the default) follows the device's theme, live; the toggle's Light or Dark holds, whatever the device does
{
  const t = await b.newPage({ viewport: { width: 1280, height: 700 }, colorScheme: 'light' });
  await t.goto(BASE + '/typography', { waitUntil: 'networkidle' });
  const html = () => t.evaluate(() => document.documentElement.className);
  const first = await html();
  await t.emulateMedia({ colorScheme: 'dark' });
  await t.waitForTimeout(300);
  const followed = await html();
  await t.click('header button[aria-label="Switch between light and dark"]');
  await t.emulateMedia({ colorScheme: 'dark' });
  await t.waitForTimeout(300);
  const held = await html();
  await t.click('header button[aria-label="Switch between light and dark"]');
  await t.waitForTimeout(300);
  const back = await html();
  check(first === 'light' && followed === 'dark' && held === 'light' && back === 'dark', 'the site follows the device live until the toggle is used, which then holds, and flips it back ' + JSON.stringify({ first, followed, held, back }));
  // with the site held on Light, a browser switch moves the tab icon, not the navbar logo
  await t.click('header button[aria-label="Switch between light and dark"]');
  const both = () => t.evaluate(() => ({ navbar: [...document.querySelectorAll('header img')].find((i) => getComputedStyle(i).display !== 'none').getAttribute('src'), tab: document.getElementById('kb-icon').getAttribute('href') }));
  await t.emulateMedia({ colorScheme: 'dark' });
  await t.waitForTimeout(200);
  const inDark = await both();
  await t.emulateMedia({ colorScheme: 'light' });
  await t.waitForTimeout(200);
  const inLight = await both();
  check(
    inDark.navbar === '/kbach-logo-light-64.webp' && inLight.navbar === '/kbach-logo-light-64.webp' && inDark.tab === '/kbach-icon-192.png' && inLight.tab === '/kbach-icon-light-192.png',
    'a browser switch changes the tab icon live; the navbar logo stays with the site (Light) ' + JSON.stringify({ inDark, inLight }),
  );
  await t.close();
}

// the navbar fits where you are
{
  const t = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const header = () =>
    t.evaluate(() => {
      const h = document.querySelector('header');
      return {
        brand: h.querySelector('a[aria-label="Kbach home"]').textContent.replace(/\s+/g, ' ').trim(),
        // where the links start
        siteLeft: Math.round(h.querySelector('nav[aria-label="Site"]').getBoundingClientRect().left),
        site: [...h.querySelectorAll('nav[aria-label="Site"] a')].map((a) => a.textContent + (a.getAttribute('aria-current') ? '*' : '')),
        getStarted: !!h.querySelector('a[href="/introduction"].bg-accent'),
        // the last control on the bar (GitHub, at the far right)
        last: [...h.querySelectorAll('a, button')].filter((x) => x.offsetParent).pop()?.getAttribute('aria-label'),
        // each thing on the bar and where it starts
        items: [...h.querySelectorAll('a, button')].filter((x) => x.offsetParent).map((x) => (x.getAttribute('aria-label') ?? x.textContent) + ' ' + Math.round(x.getBoundingClientRect().left)).join(', '),
        border: getComputedStyle(h).borderBottomColor,
        // a link or button taller than the bar's 36px controls has wrapped onto a second line
        rows: [...h.querySelectorAll('a, button')].filter((x) => x.offsetParent).some((x) => x.getBoundingClientRect().height > 44),
      };
    });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const home = await header();
  check(home.brand === 'Kbach' && home.site.join(',') === 'Docs,Icons,Playground' && !home.getStarted && home.last === 'Kbach on GitHub', 'home: the brand, then Docs, Icons and Playground, no Get started, GitHub at the far right ' + JSON.stringify(home));
  check(home.border === 'rgba(0, 0, 0, 0)', 'home: the bar is see-through over the hero (' + home.border + ')');
  await t.mouse.wheel(0, 600);
  await t.waitForTimeout(500);
  check((await header()).border !== 'rgba(0, 0, 0, 0)', 'home: it gets its border once the page scrolls');
  await t.goto(BASE + '/typography', { waitUntil: 'networkidle' });
  const docs = await header();
  check(docs.brand === 'Kbach' && docs.site.join(',') === 'Docs*,Icons,Playground' && docs.items === home.items, 'a docs page has the home page’s bar, each thing in its place, with Docs marked ' + JSON.stringify([home.items, docs.items]));
  // the playground is its own full-screen page, with the site's links in its own bar, and no footer
  await t.goto(BASE + '/playground', { waitUntil: 'networkidle' });
  const pg = await t.evaluate(() => ({ site: [...document.querySelectorAll('header nav[aria-label="Site"] a')].map((a) => a.textContent + (a.getAttribute('aria-current') ? '*' : '')).join(), footer: !!document.querySelector('footer') }));
  check(pg.site === 'Docs,Icons,Playground*' && !pg.footer, 'the playground’s own bar has the site’s links, Playground marked, and there’s no footer ' + JSON.stringify(pg));
  // the menu button or the links, never both: they swap at 640px. The links are centered; the theme and GitHub are always there
  for (const touch of [false, true]) {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 }, hasTouch: touch, isMobile: touch });
    await Promise.all(['/', '/typography', '/kbach-icons'].map(async (path) => {
      const n = await c.newPage();
      await n.goto(BASE + path, { waitUntil: 'networkidle' });
      const bad = [];
      for (const w of [320, 390, 639, 640, 767, 768, 1023, 1024, 1280]) {
        await n.setViewportSize({ width: w, height: 900 });
        await n.waitForTimeout(150);
        const m = await n.evaluate(() => {
          const h = document.querySelector('header');
          const seen = [...h.querySelectorAll('a, button')].filter((x) => x.offsetParent && x.getBoundingClientRect().width);
          const r = seen.map((x) => x.getBoundingClientRect()).sort((a, c) => a.left - c.left);
          const has = (s) => !!h.querySelector(s)?.offsetParent;
          return {
            fits: r.every((x, i) => x.height <= 44.5 && x.left >= 0 && x.right <= innerWidth && (!i || x.left >= r[i - 1].right - 0.5)),
            centered: !has('nav[aria-label="Site"]') || Math.abs(h.querySelector('nav[aria-label="Site"]').getBoundingClientRect().left + h.querySelector('nav[aria-label="Site"]').getBoundingClientRect().right - document.documentElement.clientWidth) <= 2,
            links: seen.filter((x) => x.closest('nav')).length, theme: has('button[aria-label="Switch between light and dark"]'), menu: has('button[aria-label="Open navigation"]'), github: has('a[aria-label="Kbach on GitHub"]'),
          };
        });
        const want = { fits: true, centered: true, links: w >= 640 ? 3 : 0, theme: true, menu: w < 640, github: true };
        if (JSON.stringify(m) !== JSON.stringify(want)) bad.push(w + ' ' + JSON.stringify(m));
      }
      check(bad.length === 0, path + (touch ? ' touch' : '') + ': from 320 to 1280px the navbar shows what fits, on one line, nothing overlapping ' + bad.join(' | '));
    }));
    await c.close();
  }
  // the phone menu starts with where you are
  await t.setViewportSize({ width: 390, height: 800 });
  await t.goto(BASE + '/typography', { waitUntil: 'networkidle' });
  await t.click('button[aria-label="Open navigation"]');
  await t.waitForTimeout(400);
  const places = await t.$$eval('.fixed nav[aria-label="Site"] a', (as) => as.map((a) => a.textContent + (a.getAttribute('aria-current') ? '*' : '')));
  check(places.join(',') === 'Docs*,Icons,Playground', 'the phone menu: Docs (current), Icons, Playground, then the sections (' + places.join(',') + ')');
  const pinned = await t.evaluate(() => {
    const list = document.querySelector('.fixed nav[aria-label="Documentation"]').parentElement;
    list.scrollTop = list.scrollHeight;
    const r = document.querySelector('.fixed nav[aria-label="Site"]').getBoundingClientRect();
    return { scrolled: list.scrollTop > 100, top: Math.round(r.top) };
  });
  check(pinned.scrolled && pinned.top >= 52 && pinned.top <= 58, 'those three stay in view while the page list scrolls ' + JSON.stringify(pinned));
  // a tablet: the bar has the links, so the page list opens from a button on the page, with only the list
  await t.setViewportSize({ width: 820, height: 1000 });
  await t.goto(BASE + '/typography', { waitUntil: 'networkidle' });
  await t.click('article button:has-text("All pages")');
  await t.waitForTimeout(400);
  const tablet = await t.evaluate(() => ({ list: !!document.querySelector('.fixed nav[aria-label="Documentation"]')?.offsetParent || !!document.querySelector('.fixed nav[aria-label="Documentation"]')?.getBoundingClientRect().width, links: document.querySelector('.fixed nav[aria-label="Site"]').getBoundingClientRect().width }));
  await t.click('.fixed nav[aria-label="Documentation"] a[href="/colors"]');
  await t.waitForURL(BASE + '/colors');
  check(tablet.list && tablet.links === 0, '820px: "All pages" opens the page list, without the bar’s links again ' + JSON.stringify(tablet));
  await t.setViewportSize({ width: 390, height: 800 });
  // on the home page the menu is the home links, not the docs' pages
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  await t.click('button[aria-label="Open navigation"]');
  await t.waitForTimeout(400);
  const homeMenu = await t.evaluate(() => {
    const panel = document.querySelector('.fixed.inset-0.z-40');
    return {
      links: [...panel.querySelectorAll('nav[aria-label="Site"] a [data-label]')].map((s) => s.textContent),
      docsList: !!panel.querySelector('nav[aria-label="Documentation"]'),
      getStarted: /Get started/.test(panel.textContent),
    };
  });
  // no Get started in the menu (as in the header: the hero has it)
  check(homeMenu.links.join(',') === 'Docs,Icons,Playground' && !homeMenu.docsList && !homeMenu.getStarted, 'the home page phone menu: the same three links, no Get started, not the docs list ' + JSON.stringify(homeMenu));
  await t.click('.fixed.inset-0.z-40 nav a:has-text("Icons")');
  await t.waitForTimeout(400);
  check(new URL(t.url()).pathname === '/kbach-icons' && !(await t.isVisible('button[aria-label="Close navigation"]')), 'picking one goes there and closes the menu');
  // a docs page's bar starts see-through too
  await t.setViewportSize({ width: 1440, height: 900 });
  await t.goto(BASE + '/typography', { waitUntil: 'networkidle' });
  const top = await t.evaluate(() => ({ bg: getComputedStyle(document.querySelector('header')).backgroundColor, border: getComputedStyle(document.querySelector('header')).borderBottomColor }));
  check(top.bg === 'rgba(0, 0, 0, 0)' && top.border === 'rgba(0, 0, 0, 0)', 'a docs page: the bar is see-through at the top ' + JSON.stringify(top));
  await t.close();
}

// "Works with", as a map beside the headline: the engine, its three packages, seven setups. Pointing at a
// setup lights its path back to the engine (two lines) and says how Kbach plugs in; every node is a link.
for (const [w, beside] of [[1440, true], [1024, true], [390, false]]) {
  const t = await b.newPage({ viewport: { width: w, height: 900 } });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  await t.waitForTimeout(900); // the hero's rise-in
  const m = await t.evaluate(() => {
    const box = document.querySelector('[data-network]').getBoundingClientRect();
    const h1 = document.querySelector('h1').getBoundingClientRect();
    const nodes = [...document.querySelectorAll('[data-network] a')].map((a) => a.getBoundingClientRect());
    const overlap = nodes.some((a, i) => nodes.some((c, j) => j > i && a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1));
    return {
      nodes: nodes.length,
      beside: box.left >= h1.right - 1,
      below: box.top >= h1.bottom,
      inside: nodes.every((n) => n.left >= 0 && n.right <= innerWidth),
      overlap,
    };
  });
  check(m.nodes === 11 && (beside ? m.beside : m.below) && m.inside && !m.overlap, w + 'px: the map is ' + (beside ? 'beside' : 'under') + ' the headline, its 11 nodes inside the window, none on another ' + JSON.stringify(m));
  if (w === 1440) {
    const lit = () => t.evaluate(() => ({ lines: document.querySelectorAll('[data-network] line[data-lit]').length, says: document.querySelector('[data-network-says]').textContent }));
    const before = await lit();
    await t.hover('[data-tool="Next.js"]');
    await t.waitForTimeout(350);
    const next = await lit();
    check(before.lines === 0 && next.lines === 2 && next.says.includes('globals.css'), 'pointing at Next.js lights its two lines and says how it plugs in ' + JSON.stringify({ before, next }));
    await t.hover('[data-package="native"]');
    await t.waitForTimeout(350);
    const native = await lit();
    check(native.lines === 3 && native.says.includes('React Native and Expo'), 'pointing at @kbach/react-native lights it and its two setups (3 lines) ' + JSON.stringify(native));
    await t.mouse.move(5, 5);
    await t.waitForTimeout(350);
    check((await lit()).lines === 0, 'and moving away puts the map back');
    // the keyboard too
    await t.focus('[data-tool="Plain HTML"]');
    await t.waitForTimeout(350);
    const keyed = await lit();
    check(keyed.lines === 2 && keyed.says.includes('script tag'), 'a node in focus lights its path too ' + JSON.stringify(keyed));
    const hrefs = await t.$$eval('[data-network] a', (as) => as.map((a) => a.getAttribute('href')));
    check(hrefs.includes('/installation?tab=nextjs') && hrefs.includes('/how-it-works') && hrefs.includes('/plain-html'), 'its nodes link to where to start ' + JSON.stringify(hrefs));
  }
  await t.close();
}

// The map fits whatever its labels' widths: a 320px phone and a bigger browser text size. Labels
// that would cross an edge or touch the engine are nudged back in; the lines follow them.
for (const [lang, w, root] of [['en', 320, '16px'], ['en', 320, '20px'], ['en', 430, '20px'], ['en', 1440, '20px']]) {
  const t = await b.newPage({ viewport: { width: w, height: 900 } });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  await t.evaluate((size) => (document.documentElement.style.fontSize = size), root);
  await t.waitForTimeout(1200);
  const m = await t.evaluate(() => {
    const box = document.querySelector('[data-network]');
    const r = box.getBoundingClientRect();
    const svg = box.querySelector('svg');
    const vb = svg.viewBox.baseVal;
    const s = svg.getBoundingClientRect();
    const nodes = [...box.querySelectorAll('a')].map((a) => ({ name: a.textContent.trim() || 'engine', r: a.getBoundingClientRect() }));
    const mids = nodes.map(({ r }) => [r.left + r.width / 2, r.top + r.height / 2]);
    const ends = [...box.querySelectorAll('line')].flatMap((l) => [
      [s.left + (l.x1.baseVal.value / vb.width) * s.width, s.top + (l.y1.baseVal.value / vb.height) * s.height],
      [s.left + (l.x2.baseVal.value / vb.width) * s.width, s.top + (l.y2.baseVal.value / vb.height) * s.height],
    ]);
    return {
      outside: nodes.filter(({ r: n }) => n.left < r.left - 0.5 || n.right > r.right + 0.5 || n.top < r.top - 0.5 || n.bottom > r.bottom + 0.5).map((n) => n.name),
      overlap: nodes.flatMap((a, i) => nodes.filter((c, j) => j > i && a.r.left < c.r.right - 1 && c.r.left < a.r.right - 1 && a.r.top < c.r.bottom - 1 && c.r.top < a.r.bottom - 1).map((c) => a.name + ' / ' + c.name)),
      loose: ends.filter(([x, y]) => !mids.some(([mx, my]) => Math.abs(mx - x) < 1.5 && Math.abs(my - y) < 1.5)).length,
    };
  });
  check(m.outside.length === 0 && m.overlap.length === 0 && m.loose === 0, lang + ' ' + w + 'px, text ' + root + ': every label inside the map, none on another, every line on a label ' + JSON.stringify(m));
  // no line runs through, or within 6px of, a label it doesn't join
  const crossings = await t.evaluate(() => {
    const box = document.querySelector('[data-network]');
    const nodes = [...box.querySelectorAll('[data-key]')].map((n) => ({ key: n.dataset.key, r: n.getBoundingClientRect() }));
    const svg = box.querySelector('svg');
    const ctm = svg.getScreenCTM();
    const pt = (x, y) => {
      const q = new DOMPoint(x, y).matrixTransform(ctm);
      return [q.x, q.y];
    };
    const nodeAt = ([x, y]) => nodes.find((n) => x >= n.r.left - 1 && x <= n.r.right + 1 && y >= n.r.top - 1 && y <= n.r.bottom + 1)?.key;
    const hits = [];
    for (const l of svg.querySelectorAll('line')) {
      const a = pt(+l.getAttribute('x1'), +l.getAttribute('y1'));
      const c = pt(+l.getAttribute('x2'), +l.getAttribute('y2'));
      const ends = [nodeAt(a), nodeAt(c)];
      for (const n of nodes) {
        if (ends.includes(n.key)) continue;
        for (let s = 0; s <= 1; s += 0.01) {
          const x = a[0] + (c[0] - a[0]) * s;
          const y = a[1] + (c[1] - a[1]) * s;
          if (x > n.r.left - 6 && x < n.r.right + 6 && y > n.r.top - 6 && y < n.r.bottom + 6) {
            hits.push(ends.join('→') + ' by ' + n.key);
            break;
          }
        }
      }
    }
    return hits;
  });
  check(crossings.length === 0, lang + ' ' + w + 'px, text ' + root + ': no line runs through or past a label it doesn’t join (6px clear) ' + JSON.stringify(crossings));
  await t.close();
}

// Each label is as wide as its text in Firefox too: a label near the right edge (left: 80%) could
// be squeezed narrower than its text there. Chromium never shows it.
for (const engine of [chromium, firefox]) {
  const fb = await engine.launch();
  for (const [lang, w] of [['en', 390], ['en', 487], ['en', 1440]]) {
    const t = await fb.newPage({ viewport: { width: w, height: 900 } });
    await t.goto(BASE + '/', { waitUntil: 'networkidle' });
    await t.waitForTimeout(600);
    const squeezed = await t.evaluate(() =>
      [...document.querySelectorAll('[data-network] a')].flatMap((a) => {
        const box = a.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(a);
        const text = range.getBoundingClientRect();
        return text.right > box.right + 0.5 || text.left < box.left - 0.5 || a.scrollWidth > a.clientWidth + 1 ? [a.textContent.trim() + ' ' + Math.round(box.width) + '/' + Math.round(text.width)] : [];
      }),
    );
    check(squeezed.length === 0, engine.name() + ' ' + lang + ' ' + w + 'px: every map label as wide as its text ' + JSON.stringify(squeezed));
    await t.close();
  }
  await fb.close();
}

// the contents, compact: each part shows its first 5 pages; "Show N more" shows the rest, "Show fewer" hides them again
{
  const t = await ctx.newPage();
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const visible = () => t.$$eval('[data-part]', (ps) => ps.map((p) => [...p.querySelectorAll('ul a')].filter((a) => a.offsetParent).length));
  const before = await visible();
  // (a part folds only when that hides 2 pages or more: Platforms' 3 all show; Core concepts' 7
  // show 5 and "Show 2 more")
  check(JSON.stringify(before) === JSON.stringify([4, 5, 3, 5, 5, 5, 5]), 'the contents show 5 pages a part, all of a part with 6 or fewer ' + JSON.stringify(before));
  const utilities = t.locator('[data-part]').nth(3);
  const button = utilities.locator('button');
  check((await button.textContent()).trim() === 'Show 19 more' && (await button.getAttribute('aria-expanded')) === 'false', 'Utilities (24 pages) offers "Show 19 more" (' + (await button.textContent()).trim() + ')');
  check((await t.locator('[data-part]').nth(2).locator('button').count()) === 0, 'Platforms (3 pages) has no button');
  check((await t.locator('[data-part]').nth(1).locator('button').textContent()).trim() === 'Show 2 more', 'Core concepts (7 pages) offers "Show 2 more"');
  await button.scrollIntoViewIfNeeded();
  await button.click();
  const opened = await visible();
  check(opened[3] === 24 && (await button.getAttribute('aria-expanded')) === 'true' && (await button.textContent()).trim() === 'Show fewer', 'clicking it shows all 24, and it becomes "Show fewer" ' + JSON.stringify(opened));
  await button.click();
  check((await visible())[3] === 5, 'and "Show fewer" folds it back to 5');
  await t.close();
}

// the contents: a part's title opens its first page
{
  const t = await ctx.newPage();
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const part = t.locator('[data-part]').first().locator('div a');
  await part.scrollIntoViewIfNeeded();
  await part.click();
  await t.waitForURL(BASE + '/introduction');
  check(new URL(t.url()).pathname === '/introduction', 'the contents: "Getting started" opens its first page');
  await t.close();
}

// The closing: one large link on a panel, its arrow nudging over and over while the
// link is hovered (never under reduced motion), with the playground and GitHub beside it
for (const motion of ['no-preference', 'reduce']) {
  const t = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: motion });
  await t.goto(BASE + '/', { waitUntil: 'networkidle' });
  const link = t.locator('[data-closing] a[href="/introduction"]');
  await link.scrollIntoViewIfNeeded();
  await t.waitForTimeout(900);
  const arrow = () => link.locator('svg').evaluate((s) => ({ name: getComputedStyle(s).animationName, count: getComputedStyle(s).animationIterationCount }));
  const still = await arrow();
  const line = () => link.locator('[data-underline]').evaluate((s) => getComputedStyle(s).backgroundSize + ' at ' + getComputedStyle(s).backgroundPosition);
  const lineBefore = await line();
  await link.hover();
  await t.waitForTimeout(100);
  const hovered = await arrow();
  await t.waitForTimeout(600);
  const lineHovered = await line();
  check(lineBefore === '0% 4px at 50% 100%' && lineHovered === '100% 4px at 50% 100%', motion + ': the closing link’s underline grows from the middle to both ends on hover ' + JSON.stringify({ lineBefore, lineHovered }));
  if (motion === 'reduce') {
    check(hovered.name === 'none', 'reduced motion: the closing arrow stays still on hover ' + JSON.stringify(hovered));
  } else {
    await t.mouse.move(5, 5);
    await t.waitForTimeout(100);
    const left = await arrow();
    check(still.name === 'none' && hovered.name === 'nudge' && hovered.count === 'infinite' && left.name === 'none', 'the closing arrow nudges on a loop while its link is hovered, and stops after ' + JSON.stringify({ still, hovered, left }));
    const extras = await t.$$eval('[data-closing] a', (as) => as.map((a) => a.textContent.trim()));
    check(extras.includes('Try the playground') && extras.includes('Source on GitHub'), 'the closing panel offers the playground and GitHub ' + JSON.stringify(extras));
    // the footer's GitHub button has company: npm, an issue, the playground, each a button of the same size
    const row = await t.$$eval('footer ul[aria-label="Kbach elsewhere"] a', (as) => as.map((a) => ({ label: a.getAttribute('aria-label'), w: a.getBoundingClientRect().width, svg: !!a.querySelector('svg, span[aria-hidden]') })));
    check(
      JSON.stringify(row.map((r) => r.label)) === JSON.stringify(['Kbach on GitHub', 'Kbach on npm', 'Report an issue', 'Playground']) && row.every((r) => r.w === row[0].w && r.svg),
      'the footer’s GitHub button sits in a row with npm, Report an issue and Playground ' + JSON.stringify(row),
    );
  }
  await t.close();
}

check(errors.length === 0, 'no page errors ' + errors.join(' | '));
await b.close();
finish();
