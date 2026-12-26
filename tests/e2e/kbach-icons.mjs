// The icon browser, /kbach-icons, in real Chromium: every icon and logo drawn by the package, the
// search (names, groups and other words), the groups, the look, the panel (looks,
// animations, code for each kind, the SVG and its download), the address keeping all of it, the
// keys (/ and Esc), the brand logos, and the panel as a column beside the icons, and as a sheet on a phone.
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
check((await tiles.count()) === 23 && params().group === 'media', 'a group shows only its icons, and the address keeps it');
await p.getByRole('navigation', { name: 'Groups' }).getByRole('button', { name: /^All/ }).click();
await p.getByRole('radiogroup', { name: 'Look' }).first().getByRole('radio', { name: 'Solid' }).click();
// (a bell: an arrow is lines only, with nothing to fill)
const filled = await p.getByRole('button', { name: 'bell', exact: true }).evaluate((t) => [...t.querySelectorAll('svg path')].some((x) => !x.closest('mask') && getComputedStyle(x).fill !== 'none'));
check(filled && params().look === 'solid', 'Solid fills every tile in');
check((await p.getByRole('slider').count()) === 0, 'there is one line width, and nothing to set it');

// --- the picked icon has a column of its own, beside the grid
await p.getByRole('button', { name: 'bell', exact: true }).click();
const side = await p.getByRole('complementary', { name: 'bell' }).boundingBox();
const column = await p.locator('main').boundingBox();
check(side && side.x >= column.x + column.width, 'the picked icon opens beside the icons, over nothing');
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
const panel = p.getByRole('complementary', { name: 'trash' });
check(await panel.isVisible(), 'a click opens the icon in a panel');
check(params().icon === 'trash', 'the address names it');
check((await panel.getByRole('radio', { name: 'Solid' }).getAttribute('aria-checked')) === 'true', 'in the look picked for the grid');
await panel.getByRole('radio', { name: 'Outline' }).click();
check((await panel.getByRole('button', { name: 'Default', exact: true }).getAttribute('aria-pressed')) === 'true' && (await panel.locator('[data-kb-morph]').count()) === 0, 'by default the big icon stands still, and another look just shows');
await panel.getByRole('button', { name: 'morph', exact: true }).click();
await panel.locator('[data-kb-morph]').waitFor({ state: 'attached', timeout: 2000 });
await p.waitForTimeout(2300);
const at = (await panel.locator('svg.size-24 [data-kb-now]').innerHTML()).length;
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
const moved = await p.locator('svg.size-24').evaluate((n) => {
  const [a, z] = ['.kb-water', '.kb-unwater'].map((s) => new DOMMatrix(getComputedStyle(n.querySelector(s)).transform));
  return { own: n.getAnimations({ subtree: true }).filter((x) => x.effect.target !== n).length, all: n.getAnimations().length, off: Math.abs(a.e + z.e) + Math.abs(a.f + z.f) };
});
check(moved.all === 3 && moved.own === 0 && moved.off < 0.001, "fill's water moves without moving the icon (" + JSON.stringify(moved) + ')');
await panel.getByRole('button', { name: 'wiggle' }).click();
// another look or icon plays the picked animation from its start, alone
const big = p.locator('svg.size-24');
const playing = () => big.evaluateAll((all) => ({ count: all.length, morphs: all.filter((n) => n.querySelector('[data-kb-morph]')).length, times: all.flatMap((n) => n.getAnimations({ subtree: true }).map((a) => a.currentTime)) }));
const fresh = ({ count, morphs, times }) => count === 1 && morphs === 0 && times.length === 1 && times[0] < 900;
await p.waitForTimeout(1000);
await panel.getByRole('radio', { name: 'Duotone' }).click();
let now = await playing();
check(fresh(now), 'another look plays the picked animation from the start, and nothing else (' + JSON.stringify(now) + ')');
await p.waitForTimeout(1000);
await panel.getByRole('button', { name: 'edit', exact: true }).click();
now = await playing();
check((await big.getAttribute('data-kb-animate')) === 'wiggle' && fresh(now), 'and so does another icon (' + JSON.stringify(now) + ')');
await tiles.first().click();
await panel.getByRole('radio', { name: 'Solid' }).click();
const code = () => panel.locator('pre').innerText();
check((await code()) === '<Icon name="trash" variant="solid" animate="wiggle" className="size-6" />', 'the React code has the look and animation (' + (await code()) + ')');
await panel.getByRole('button', { name: 'Copy code' }).click();
check((await clipboard()) === (await code()), 'Copy code copies it');
await panel.getByRole('button', { name: 'Import' }).click();
check((await clipboard()) === "import { Icon } from '@kbach/icons/react';", 'Import copies the import line');
await panel.getByRole('radio', { name: 'HTML' }).click();
check((await code()) === '<kb-icon name="trash" variant="solid" animate="wiggle" class="size-6"></kb-icon>', 'HTML gives a <kb-icon>');
await panel.getByRole('radio', { name: 'React Native' }).click();
check((await code()).includes('className="size-6 text-ink"'), 'React Native gives it a color (no inherited color on a phone)');
await panel.getByRole('radio', { name: 'SVG' }).click();
const svg = await code();
check(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"') && svg.includes('fill="currentColor"') && svg.includes('<mask'), 'SVG gives a whole file, solid with its mask');
const [file] = await Promise.all([p.waitForEvent('download'), panel.getByRole('button', { name: /Download/ }).click()]);
check(file.suggestedFilename() === 'trash-solid.svg', 'Download saves it (' + file.suggestedFilename() + ')');
await panel.getByRole('button', { name: 'Copy the name trash' }).click();
check((await clipboard()) === 'trash', 'the name copies too');
await panel.getByRole('button', { name: 'edit', exact: true }).click();
check(await p.getByRole('complementary', { name: 'edit' }).isVisible(), 'an icon of the same group opens in its place');
await p.keyboard.press('Escape');
check((await p.getByRole('complementary').count()) === 0 && !params().icon, 'Esc closes the panel');

// --- brand logos
await search.fill('');
await p.getByRole('navigation', { name: 'Groups' }).getByRole('button', { name: 'Brand logos' }).click();
check((await tiles.count()) >= 170 && (await p.locator('main section h2').count()) === 16 && params().set === 'brands', 'Brand logos shows every logo in sixteen groups');
await p.getByRole('searchbox', { name: 'Search the brand logos' }).fill('chat');
check((await names()).includes('wechat') && (await names()).includes('snapchat'), 'a search finds logos ("chat": ' + (await names()).join(', ') + ')');
await p.getByRole('searchbox', { name: 'Search the brand logos' }).fill('');
await p.getByRole('button', { name: 'Spotify', exact: true }).click();
const spotify = p.getByRole('complementary', { name: 'Spotify' });
check((await spotify.getByRole('button', { name: /#1ED760/ }).count()) === 1, "the panel shows the brand's color");
check((await spotify.locator('svg#panel-spotify').count()) === 1, 'and draws the logo with ids of its own, apart from the grid');
await spotify.getByRole('radio', { name: 'Badge' }).click();
check((await spotify.locator('pre').innerText()) === '<BrandIcon name="spotify" variant="badge" className="size-6" />', 'and its code, in the look picked');
await spotify.getByRole('radio', { name: 'SVG' }).click();
check((await spotify.locator('pre').innerText()).includes('<title>Spotify</title><rect'), 'the SVG is titled, with the badge');

// a long name wraps, and nothing in the heading is cut off
await p.goto(BASE + '/kbach-icons?set=brands&icon=hugging-face&look=brand', { waitUntil: 'networkidle' });
const heading = p.getByRole('complementary', { name: 'Hugging Face' }).locator('h2');
check((await heading.evaluate((h) => h.scrollWidth <= h.clientWidth && getComputedStyle(h).textOverflow !== 'ellipsis')), 'the whole of "Hugging Face" shows in its heading');
// a navy logo would be lost on the dark page
const tile = () => p.getByRole('button', { name: 'Volkswagen', exact: true }).locator('svg').evaluate((n) => getComputedStyle(n).backgroundColor);
const byDay = await tile();
await p.evaluate(() => document.documentElement.classList.add('dark'));
check(byDay === 'rgba(0, 0, 0, 0)' && (await tile()) !== byDay, 'a navy logo gets a light tile in the dark theme only (' + byDay + ', ' + (await tile()) + ')');
await p.evaluate(() => document.documentElement.classList.remove('dark'));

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
check(await p.getByRole('complementary', { name: 'GitHub' }).isVisible(), 'a link with ?set=brands&icon=github opens the GitHub logo');
check((await p.getByRole('radiogroup', { name: 'Logo look' }).getByRole('radio', { name: 'Mono' }).getAttribute('aria-checked')) === 'true', 'in the look it names');

// --- a phone: the panel is a sheet over the page, which holds still
const phone = await b.newContext({ ...devices['iPhone 13'] });
const q = await phone.newPage();
const phoneErrors = siteErrors(q);
await q.goto(BASE + '/kbach-icons', { waitUntil: 'networkidle' });
await q.locator('main section ul button').nth(4).tap();
const sheet = q.getByRole('complementary');
await q.waitForTimeout(400); // it slides in
const box = await sheet.boundingBox();
const vh = q.viewportSize().height;
check(box && Math.abs(box.y + box.height - vh) < 2 && box.width >= 380, 'on a phone the panel is a sheet at the bottom, full width');
check((await q.evaluate(() => document.documentElement.style.overflow)) === 'hidden', 'and the page behind it holds still');
const pinned = await q.evaluate(() => {
  const bar = document.querySelector('main .sticky');
  return [...bar.querySelectorAll('[role=radiogroup]')].filter((g) => g.offsetParent).length;
});
check(pinned === 0, 'the bar a phone keeps on screen holds only the search and the groups');

check(errors.length === 0 && phoneErrors.length === 0, 'no page errors (' + [...errors, ...phoneErrors].join(' | ') + ')');
await b.close();
finish();
