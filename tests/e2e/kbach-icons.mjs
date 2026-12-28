// The icon browser, /kbach-icons, in real Chromium: every icon and logo drawn by the package, the
// search (names, groups and other words), the groups, the look, the panel (looks,
// animations, code for each kind, the SVG and its download), the address keeping all of it, the
// keys (/ and Esc), the brand logos, and the popup: it fits, its header stays, the arrows, Esc and the focus after.
import { readFile } from 'node:fs/promises';
import { iconGroups } from '@kbach/icons';
import { chromium, devices } from 'playwright';
import { check, finish, siteErrors } from './check.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 950 }, acceptDownloads: true });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
const p = await ctx.newPage();
const errors = siteErrors(p);
const clipboard = () => p.evaluate(() => navigator.clipboard.readText());
const params = () => Object.fromEntries(new URL(p.url()).searchParams);

await p.goto(BASE + '/kbach-icons', { waitUntil: 'networkidle' });
const tiles = p.locator('main section ul button');
const names = () => tiles.locator('span:last-child').allInnerTexts();
check((await p.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'Icons', exact: true }).getAttribute('aria-current')) === 'page', "the header's Icons tab says you're here");
check((await tiles.count()) >= 320, 'it draws every icon (' + (await tiles.count()) + ')');
check((await p.locator('main section h2').count()) === 12, 'in twelve groups');
const html = await (await p.request.get(BASE + '/kbach-icons')).text();
check((html.match(/<svg/g) ?? []).length >= 320, "the icons are in the page's HTML, before any script");

// --- search
const search = p.getByRole('searchbox', { name: 'Search the icons' });
await search.fill('delete');
check((await names()).includes('trash'), 'a search finds an icon by another word for it ("delete" finds trash: ' + (await names()).join(', ') + ')');
await search.fill('cog');
check((await names()).join() === 'settings', '"cog" finds settings');
await search.fill('weather');
check((await names()).includes('cloud-rain'), 'a search finds a group by its name');
check(params().q === 'weather', 'the address keeps the search');
await search.fill('google');
check((await tiles.count()) === 0 && (await p.getByText('Nothing called').isVisible()), 'no match says so');
const elsewhere = p.getByRole('button', { name: /in brand logos/ });
check(await elsewhere.isVisible(), 'and offers the brand logos that match (' + (await elsewhere.innerText()) + ')');
await search.fill('');
await p.locator('body').click({ position: { x: 5, y: 600 } });
await p.keyboard.press('/');
check(await search.evaluate((el) => el === document.activeElement), '"/" puts the cursor in the icon search');
check(!(await p.getByRole('dialog').isVisible().catch(() => false)), "and doesn't open the docs' search");

// --- groups, look
await p.getByRole('navigation', { name: 'Groups' }).getByRole('button', { name: /^Media/ }).click();
check((await tiles.count()) === iconGroups.find((g) => g.name === 'Media').icons.length && params().group === 'media', 'a group shows only its icons, and the address keeps it');
await p.getByRole('navigation', { name: 'Groups' }).getByRole('button', { name: /^All/ }).click();
await p.getByRole('radiogroup', { name: 'Look' }).first().getByRole('radio', { name: 'Solid' }).click();
// (a bell: an arrow is lines only, with nothing to fill)
const filled = await p.getByRole('button', { name: 'bell', exact: true }).evaluate((t) => [...t.querySelectorAll('svg path')].some((x) => !x.closest('mask') && getComputedStyle(x).fill !== 'none'));
check(filled && params().look === 'solid', 'Solid fills every tile in');
check((await p.getByRole('slider').count()) === 0, 'there is one line width, and nothing to set it');

// --- the icons fill the page beside the groups, and a picked one opens in a popup
const wide = await p.evaluate(() => {
  const main = document.querySelector('main').getBoundingClientRect();
  return { gap: document.documentElement.clientWidth - main.right, grid: document.querySelector('main ul').getBoundingClientRect().right - main.right };
});
check(wide.gap <= 40 && Math.abs(wide.grid) <= 16, 'the icons reach the right side (' + JSON.stringify(wide) + ')');
/** What the popup looks like: over everything, in the middle, and whether its content scrolls. */
const popup = (page) =>
  page.evaluate(() => {
    const d = document.querySelector('dialog[open]');
    const r = d.getBoundingClientRect();
    const body = d.querySelector('[data-popup-body]');
    return { top: d.matches(':modal'), off: Math.round(Math.abs(r.left + r.right - innerWidth) + Math.abs(r.top + r.bottom - innerHeight)), inside: r.top >= 0 && r.bottom <= innerHeight, scrolls: body.scrollHeight - body.clientHeight, sideways: body.scrollWidth - body.clientWidth, height: Math.round(r.height) };
  });
await p.getByRole('button', { name: 'bell', exact: true }).click();
await p.waitForTimeout(300);
let pop = await popup(p);
check(pop.top && pop.off <= 2 && pop.inside, 'the picked icon opens in a popup in the middle (' + JSON.stringify(pop) + ')');
const heights = new Set();
for (const kind of ['React', 'React Native', 'HTML', 'SVG']) {
  await p.getByRole('dialog').getByRole('radio', { name: kind, exact: true }).click();
  heights.add((await popup(p)).height);
}
check(heights.size === 1, 'its size stays the same whatever code it shows (' + [...heights].join(', ') + ')');
const sizes = [[1920, 1080], [1366, 768], [1280, 640], [820, 1180], [390, 844]];
const fits = [];
for (const [width, height] of sizes) {
  await p.setViewportSize({ width, height });
  for (const kind of ['React', 'SVG']) {
    await p.getByRole('dialog').getByRole('radio', { name: kind, exact: true }).click();
    const at = await popup(p);
    if (at.scrolls > 0 || at.sideways > 0 || !at.inside) fits.push(width + 'x' + height + ' ' + kind + ' ' + JSON.stringify(at));
  }
}
check(fits.length === 0, 'it fits without scrolling, from a large screen to a phone' + (fits.length ? ': not ' + fits.join('; ') : ''));
await p.setViewportSize({ width: 700, height: 420 });
const head = () => p.locator('dialog header').evaluate((n) => n.getBoundingClientRect().top);
const before = await head();
const rolled = await p.locator('[data-popup-body]').evaluate((n) => ((n.scrollTop = 9999), n.scrollTop));
check(rolled > 0 && (await head()) === before, 'on a screen too small for it, the header stays while the rest scrolls (' + rolled + ')');
await p.setViewportSize({ width: 1440, height: 950 });
await p.keyboard.press('ArrowRight');
check(params().icon === 'bell-ring', 'the right key goes to the next icon (' + params().icon + ')');
await p.keyboard.press('ArrowLeft');
await p.keyboard.press('Escape');
check((await p.getByRole('dialog').count()) === 0 && !params().icon, 'Esc closes it');
check((await p.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === 'bell', 'and the focus goes back to the icon');
await p.getByRole('button', { name: 'bell', exact: true }).click();
await p.mouse.click(20, 500);
check((await p.getByRole('dialog').count()) === 0, 'a click beside it closes it too');
await p.getByRole('button', { name: 'bell', exact: true }).click();
await p.keyboard.press('Control+k');
await p.getByRole('dialog', { name: 'Search' }).waitFor({ timeout: 2000 });
check((await p.getByRole('dialog').count()) === 1, 'Ctrl+K makes way for the site’s search');
await p.keyboard.press('Escape');

// --- a hovered tile plays its icon's own motion
await search.fill('clock');
await tiles.first().hover();
check((await tiles.first().locator('svg[data-kb-animate="auto"]').count()) === 1, 'a hovered tile plays its own motion');
await p.mouse.move(0, 0);
check((await p.locator('main li svg[data-kb-animate]').count()) === 0, 'and stops when the pointer leaves');

// --- the panel
await search.fill('trash');
await tiles.first().click();
const panel = p.getByRole('dialog');
check(await panel.isVisible(), 'a click opens the icon in a panel');
check(params().icon === 'trash', 'the address names it');
check((await panel.getByRole('radio', { name: 'Solid' }).getAttribute('aria-checked')) === 'true', 'in the look picked for the grid');
await panel.getByRole('radio', { name: 'Outline' }).click();
// the popup's look is its own: the grid keeps the one picked for it, and isn't drawn again
await p.evaluate(() => {
  window.gridChanges = 0;
  new MutationObserver((all) => (window.gridChanges += all.length)).observe(document.querySelector('main'), { subtree: true, childList: true, attributes: true });
});
await panel.getByRole('radio', { name: 'Duotone' }).click();
await panel.getByRole('radio', { name: 'Outline' }).click();
const grid = { look: params().look, changes: await p.evaluate(() => window.gridChanges) };
check(grid.look === 'solid' && grid.changes === 0, 'another look in the popup leaves the grid alone (' + JSON.stringify(grid) + ')');
check((await panel.getByRole('button', { name: 'Default', exact: true }).getAttribute('aria-pressed')) === 'true' && (await panel.locator('[data-kb-morph]').count()) === 0 && (await panel.locator('svg[data-stage]').getAttribute('data-kb-animate')) === null, 'by default another look just shows');
await panel.getByRole('button', { name: 'Default', exact: true }).click();
check((await panel.locator('svg[data-stage]').getAttribute('data-kb-animate')) === null, 'and the big icon stands still');
await panel.getByRole('button', { name: 'Play again' }).click();
const hello = await panel.locator('svg[data-stage]').evaluate((n) => ({ is: n.dataset.kbAnimate, rounds: [...new Set(n.getAnimations({ subtree: true }).map((a) => a.effect.getTiming().iterations))] }));
check(hello.is === 'auto' && hello.rounds.join() === '1', 'Play again plays its own motion, once (' + JSON.stringify(hello) + ')');
// the animations are the icon itself, playing while pointed at
const beat = panel.getByRole('button', { name: 'beat', exact: true });
await beat.hover();
check((await beat.locator('svg[data-kb-animate="beat"]').count()) === 1 && (await panel.locator('button svg[data-kb-animate]').count()) === 1, 'an animation plays on its own tile while pointed at');
await p.mouse.move(0, 0);
check((await beat.locator('svg[data-kb-animate]').count()) === 0, 'and stops after');
await panel.getByRole('button', { name: 'morph', exact: true }).click();
await panel.locator('[data-kb-morph]').waitFor({ state: 'attached', timeout: 2000 });
await p.waitForTimeout(2300);
const at = (await panel.locator('svg[data-stage] [data-kb-now]').innerHTML()).length;
check((await panel.locator('[data-kb-morph]').count()) === 0 && at > 0, 'morph shows itself: into the next icon and back');
await panel.getByRole('radio', { name: 'Solid' }).click();
check((await panel.locator('[data-kb-morph]').count()) === 1, 'and then the big icon fills from outline to solid');
check((await panel.locator('pre').innerText()) === '<Icon name="trash" variant="solid" morph className="size-6" />', 'its code says morph');
await panel.getByRole('button', { name: 'auto' }).click();
check((await panel.locator('svg[data-kb-own="trash"]').evaluate((n) => n.getAnimations({ subtree: true }).length)) >= 3, "the trash plays its own motion, part by part");
await panel.getByRole('button', { name: 'wiggle' }).click();
check((await panel.locator('svg[data-kb-animate="wiggle"]').count()) === 1, 'an animation plays on the big icon');
// the water's two groups read one pair of numbers off the svg: moved by animations of their own,
// Chromium rounds them apart at a display scale of 125% and the icon shakes
await panel.getByRole('button', { name: 'fill', exact: true }).click();
const moved = await p.locator('svg[data-stage]').evaluate((n) => {
  const [a, z] = ['.kb-water', '.kb-unwater'].map((s) => new DOMMatrix(getComputedStyle(n.querySelector(s)).transform));
  return { own: n.getAnimations({ subtree: true }).filter((x) => x.effect.target !== n).length, all: n.getAnimations().length, off: Math.abs(a.e + z.e) + Math.abs(a.f + z.f) };
});
check(moved.all === 3 && moved.own === 0 && moved.off < 0.001, "fill's water moves without moving the icon (" + JSON.stringify(moved) + ')');
await panel.getByRole('button', { name: 'wiggle' }).click();
// another look or icon plays the picked animation from its start, alone
const big = p.locator('svg[data-stage]');
const playing = () => big.evaluateAll((all) => ({ count: all.length, morphs: all.filter((n) => n.querySelector('[data-kb-morph]')).length, times: all.flatMap((n) => n.getAnimations({ subtree: true }).map((a) => a.currentTime)) }));
const fresh = ({ count, morphs, times }) => count === 1 && morphs === 0 && times.length === 1 && times[0] < 900;
await p.waitForTimeout(1000);
await panel.getByRole('radio', { name: 'Duotone' }).click();
let now = await playing();
check(fresh(now), 'another look plays the picked animation from the start, and nothing else (' + JSON.stringify(now) + ')');
await p.waitForTimeout(1000);
await panel.getByRole('button', { name: 'Next' }).click();
now = await playing();
check((await big.getAttribute('data-kb-animate')) === 'wiggle' && fresh(now), 'and so does another icon (' + JSON.stringify(now) + ')');
await panel.getByRole('button', { name: 'Previous' }).click();
await panel.getByRole('radio', { name: 'Solid' }).click();
const code = () => panel.locator('pre').innerText();
check((await code()) === '<Icon name="trash" variant="solid" animate="wiggle" className="size-6" />', 'the React code has the look and animation (' + (await code()) + ')');
await panel.getByRole('button', { name: 'Copy code' }).click();
check((await clipboard()) === (await code()), 'Copy code copies it');
await panel.getByRole('button', { name: 'Copy the import line' }).click();
check((await clipboard()) === "import { Icon } from '@kbach/icons/react';", 'the import line copies too');
await panel.getByRole('radio', { name: '32' }).click();
check((await code()).includes('className="size-8"'), 'a size picked is in the code');
// the big icon follows every size, by a step that can be seen, and its card never jumps
{
  const steps = [];
  for (const px of ['16', '20', '24', '32', '48']) {
    await panel.getByRole('radio', { name: px }).click();
    await p.waitForTimeout(100);
    // once it has grown (its set width: an animation can tilt it)
    await panel.locator('svg[data-stage]').evaluate((n) => Promise.all(n.getAnimations().filter((x) => x instanceof CSSTransition).map((x) => x.finished.catch(() => {}))));
    steps.push(await panel.locator('svg[data-stage]').evaluate((n) => [Math.round(parseFloat(getComputedStyle(n).width)), Math.round(n.parentElement.getBoundingClientRect().height)]));
  }
  check(steps.map((s) => s[0]).join() === '48,60,72,96,144' && new Set(steps.map((s) => s[1])).size === 1, 'the big icon is 3 times the size picked, for every size, on a card that stays as tall ' + JSON.stringify(steps));
}
await panel.getByRole('radio', { name: '24' }).click();
await panel.getByRole('radio', { name: 'HTML' }).click();
check((await code()) === '<kb-icon name="trash" variant="solid" animate="wiggle" class="size-6"></kb-icon>', 'HTML gives a <kb-icon>');
await panel.getByRole('radio', { name: 'React Native' }).click();
check((await code()).includes('className="size-6 text-ink"'), 'React Native gives it a color (no inherited color on a phone)');
await panel.getByRole('radio', { name: 'SVG' }).click();
const svg = await code();
check(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" width="24"') && svg.includes('<mask') && !svg.includes('class='), 'SVG gives a whole file that needs no Kbach, solid with its mask');
const [file] = await Promise.all([p.waitForEvent('download'), panel.getByRole('button', { name: /Download/ }).click()]);
check(file.suggestedFilename() === 'trash-solid.svg' && (await readFile(await file.path(), 'utf8')) === svg, 'Download saves the same (' + file.suggestedFilename() + ')');
const offCenter = await panel.getByRole('radiogroup', { name: 'Code for' }).getByRole('radio').evaluateAll((all) =>
  all.map((o) => {
    const text = document.createRange();
    text.selectNodeContents(o);
    const [a, b] = [o.getBoundingClientRect(), text.getBoundingClientRect()];
    return Math.abs(a.left + a.width / 2 - (b.left + b.width / 2));
  }),
);
check(offCenter.length === 4 && offCenter.every((d) => d < 1), "each code tab's name is in the middle of its line (" + offCenter.map((d) => d.toFixed(1)).join(', ') + ')');
await panel.getByRole('button', { name: 'Copy the name trash' }).click();
check((await clipboard()) === 'trash', 'the name copies too');
await p.keyboard.press('Escape');
check((await p.getByRole('dialog').count()) === 0 && !params().icon, 'Esc closes the panel');

// --- brand logos
await search.fill('');
await p.getByRole('navigation', { name: 'Groups' }).getByRole('button', { name: 'Brand logos' }).click();
check((await tiles.count()) >= 170 && (await p.locator('main section h2').count()) === 16 && params().set === 'brands', 'Brand logos shows every logo in sixteen groups');
await p.getByRole('searchbox', { name: 'Search the brand logos' }).fill('chat');
check((await names()).includes('wechat') && (await names()).includes('snapchat'), 'a search finds logos ("chat": ' + (await names()).join(', ') + ')');
await p.getByRole('searchbox', { name: 'Search the brand logos' }).fill('');
const sets = p.getByRole('radiogroup', { name: 'Show' });
check((await sets.getByRole('radio', { name: 'Brand logos' }).getAttribute('aria-checked')) === 'true', "the sidebar's Brand logos opens the tab under the title too");
await sets.getByRole('radio', { name: 'Icons', exact: true }).click();
check(params().set !== 'brands', 'the Icons tab goes back to the icons');
await sets.getByRole('radio', { name: 'Brand logos', exact: true }).click();
const twice = await p.$$eval('main svg [id]', (all) => all.map((e) => e.id).filter((id, i, ids) => ids.indexOf(id) !== i));
check(twice.length === 0, "the look switch's logo and the grid's don't share a gradient's id " + twice.join(', '));
await p.getByRole('button', { name: 'Spotify', exact: true }).click();
const spotify = p.getByRole('dialog', { name: 'Spotify' });
check((await spotify.getByRole('button', { name: /#1ED760/ }).count()) === 1, "the panel shows the brand's color");
check((await spotify.locator('svg#panel-spotify').count()) === 1, 'and draws the logo with ids of its own, apart from the grid');
await spotify.getByRole('radio', { name: 'Badge' }).click();
check((await spotify.locator('pre').innerText()) === '<BrandIcon name="spotify" variant="badge" className="size-6" />', 'and its code, in the look picked');
await spotify.getByRole('radio', { name: 'SVG' }).click();
check((await spotify.locator('pre').innerText()).includes('<title>Spotify</title><rect'), 'the SVG is titled, with the badge');

// a long name wraps, and nothing in the heading is cut off
// Kbach's own logo is one of them
check((await p.goto(BASE + '/kbach-icons?set=brands&icon=kbach&look=brand', { waitUntil: 'networkidle' }).then(() => p.locator('svg [id*="kbach"]').count())) > 0, 'Kbach’s own logo is there, in its gold');
await p.goto(BASE + '/kbach-icons?set=brands&icon=hugging-face&look=brand', { waitUntil: 'networkidle' });
const heading = p.getByRole('dialog', { name: 'Hugging Face' }).locator('h2');
check((await heading.evaluate((h) => h.scrollWidth <= h.clientWidth && getComputedStyle(h).textOverflow !== 'ellipsis')), 'the whole of "Hugging Face" shows in its heading');
// a navy logo would be lost on the dark page
const tile = () => p.getByRole('button', { name: 'Volkswagen', exact: true }).locator('svg').evaluate((n) => getComputedStyle(n).backgroundColor);
const byDay = await tile();
await p.evaluate(() => document.documentElement.classList.add('dark'));
check(byDay === 'rgba(0, 0, 0, 0)' && (await tile()) !== byDay, 'a navy logo gets a light tile in the dark theme only (' + byDay + ', ' + (await tile()) + ')');
await p.evaluate(() => document.documentElement.classList.remove('dark'));

await p.keyboard.press('Escape');
// the other list starts at its top, from however far down this one was, and back
for (const label of ['Icons', 'Brand logos']) {
  await p.evaluate(() => window.scrollTo({ top: 2500, behavior: 'instant' }));
  const from = await p.evaluate(() => window.scrollY);
  await p.getByRole('navigation', { name: 'Groups' }).getByRole('button', { name: label, exact: true }).click();
  await p.waitForTimeout(300);
  const to = await p.evaluate(() => window.scrollY);
  check(from > 1000 && to === 0, `${label} opens at the top (from ${from} to ${to})`);
}

// --- an address opens what it names
await p.goto(BASE + '/kbach-icons?set=brands&icon=github&look=mono', { waitUntil: 'networkidle' });
check(await p.getByRole('dialog', { name: 'GitHub' }).isVisible(), 'a link with ?set=brands&icon=github opens the GitHub logo');
check((await p.getByRole('radiogroup', { name: 'Logo look' }).getByRole('radio', { name: 'Mono' }).getAttribute('aria-checked')) === 'true', 'in the look it names');

// --- a phone: the panel is a sheet over the page, which holds still
const phone = await b.newContext({ ...devices['iPhone 13'] });
const q = await phone.newPage();
const phoneErrors = siteErrors(q);
await q.goto(BASE + '/kbach-icons', { waitUntil: 'networkidle' });
await q.locator('main section ul button').nth(4).tap();
const sheet = q.getByRole('dialog');
await q.waitForTimeout(400); // it slides in
const box = await sheet.boundingBox();
const vh = q.viewportSize().height;
check(box && box.width >= 360 && box.y >= 0 && box.y + box.height <= vh, 'on a phone the popup fills the width, inside the screen');
check((await q.evaluate(() => document.documentElement.style.overflow)) === 'hidden', 'and the page behind it holds still');
const tabs = await sheet.getByRole('radio', { name: 'React Native' }).boundingBox();
check(tabs && tabs.y + tabs.height < vh, 'the code starts on its first screen (' + Math.round(tabs.y) + ' of ' + vh + ')');
const pinned = await q.evaluate(() => {
  const bar = document.querySelector('main .sticky');
  return [...bar.querySelectorAll('[role=radiogroup]')].filter((g) => g.offsetParent).length;
});
check(pinned === 0, 'the bar a phone keeps on screen holds only the search and the groups');

// the sidebar's groups open as a drawer from the left
await sheet.getByRole('button', { name: 'Close' }).tap();
const above = await q.evaluate(() => {
  const [, look] = [...document.querySelectorAll('main [role=radiogroup]')].filter((g) => g.offsetParent);
  const looks = [...look.children].map((o) => o.textContent.trim() + (o.querySelector('svg')?.getBoundingClientRect().width > 0 ? '+drawing' : '') + (o.scrollWidth > o.clientWidth ? ' CUT' : ''));
  return { looks: looks.join(), sideways: document.documentElement.scrollWidth - innerWidth, first: Math.round(document.querySelector('main section li').getBoundingClientRect().top) };
});
check(above.looks === 'Outline+drawing,Solid+drawing,Duotone+drawing', 'a phone shows each look as a drawing and its name (' + above.looks + ')');
check(above.sideways <= 0 && above.first < vh, 'and icons on its first screen (' + JSON.stringify(above) + ')');
const open = q.getByRole('button', { name: /^Groups:/ });
check((await open.innerText()).includes('All'), 'a button by the search says which group shows');
await q.evaluate(() => window.scrollTo({ top: 1500, behavior: 'instant' }));
await open.tap();
const drawer = q.getByRole('dialog', { name: 'Groups' });
await q.waitForTimeout(400);
const groupsSeen = await drawer.evaluate((d) => {
  const r = d.querySelector('[data-panel]').getBoundingClientRect();
  const all = [...d.querySelectorAll('li button')].map((x) => x.getBoundingClientRect());
  return { left: r.left, groups: all.length, short: Math.min(...all.map((x) => x.height)) };
});
check(groupsSeen.left === 0 && groupsSeen.groups === 13 && groupsSeen.short >= 40, 'it opens every group in a drawer, each tall enough for a finger (' + JSON.stringify(groupsSeen) + ')');
await drawer.getByRole('button', { name: /^Media/ }).tap();
await q.waitForTimeout(500);
const picked = await q.evaluate(() => ({ group: new URL(location.href).searchParams.get('group'), under: document.querySelector('main section h2').getBoundingClientRect().top - document.querySelector('main .sticky').getBoundingClientRect().bottom, held: document.documentElement.style.overflow }));
check(!(await drawer.isVisible()) && picked.group === 'media' && picked.under >= 0 && picked.under < 200 && picked.held === '', 'picking one closes it and shows its icons, under the bar (' + JSON.stringify(picked) + ')');
check((await open.innerText()).includes('Media'), 'and the button names it');
await open.tap();
await drawer.getByRole('button', { name: 'Brand logos' }).tap();
check((await drawer.isVisible()) && (await drawer.locator('li button').count()) === 17, 'the logos’ groups open in the same drawer');
await q.waitForTimeout(300);
await q.touchscreen.tap(380, 400);
await q.waitForTimeout(400);
check(!(await drawer.isVisible()), 'a tap beside the drawer closes it');

// --- the gold mark under Icons / Brand logos stays on its line: drawn with it on load, then it slides to the other tab
{
  const page = await b.newPage({ viewport: { width: 1440, height: 950 } });
  // where the mark is on every frame
  await page.addInitScript(() => {
    window.__mark = [];
    const frame = () => {
      const r = document.querySelector('[data-tab-mark]')?.getBoundingClientRect();
      if (r) window.__mark.push({ x: r.x, y: Math.round(r.y * 10) / 10, w: r.width });
      requestAnimationFrame(frame);
    };
    frame();
  });
  await page.goto(BASE + '/kbach-icons', { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const load = await page.evaluate(() => window.__mark.splice(0));
  const full = load.at(-1).w;
  check(new Set(load.map((m) => m.y)).size === 1 && load[0].w < 1 && load.some((m) => m.w > 1 && m.w < full - 1), 'on load the gold mark is drawn along the line, and never leaves it');
  await page.getByRole('radio', { name: 'Brand logos', exact: true }).first().click();
  await page.waitForTimeout(700);
  const slide = await page.evaluate(() => window.__mark.splice(0));
  const [from, to] = [slide[0].x, slide.at(-1).x];
  check(to > from + 50 && slide.some((m) => m.x > from + 1 && m.x < to - 1) && new Set(slide.map((m) => m.y)).size === 1, 'and it slides along it to the other tab');
  await page.close();
}

check(errors.length === 0 && phoneErrors.length === 0, 'no page errors (' + [...errors, ...phoneErrors].join(' | ') + ')');
await b.close();
finish();
