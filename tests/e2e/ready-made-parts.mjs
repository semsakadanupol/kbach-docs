// The pages for beginners, in Chromium: what's in Ready-made parts opens and closes as the page says,
// the text in every example can be read in light and dark (WCAG AA), nothing on a phone goes past the
// side at any screen picked above an example, a "#" link leaves the docs where they are, and the box on
// "Every class" finds classes.
import { chromium, firefox, webkit } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = 'http://localhost:5176';
const PAGES = ['introduction', 'first-page', 'words', 'responsive-design', 'reset', 'buttons', 'cards', 'badges-and-alerts', 'nav-bars', 'menus-and-dialogs', 'form-layouts', 'page-sections', 'loading-and-empty', 'all-classes', 'all-variants'];
const b = await chromium.launch();

/** Each example's texts too faint for their background, and what reaches past the screen. */
function faults() {
  const ctx = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const rgba = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, bl, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, bl, a / 255];
  };
  const over = (top, under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3]));
  const light = (c) => {
    const [r, g, bl] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const behind = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) layers.push(rgba(getComputedStyle(e).backgroundColor));
    return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255]);
  };
  const out = [];
  for (const canvas of document.querySelectorAll('[data-preview-canvas]')) {
    for (const el of canvas.querySelectorAll('*')) {
      const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join('');
      if (!text || !el.checkVisibility() || el.closest('[disabled], [aria-hidden=true]')) continue;
      const style = getComputedStyle(el);
      const back = behind(el);
      const [x, y] = [light(over(rgba(style.color), back)), light(back)].sort((p, q) => q - p);
      const size = parseFloat(style.fontSize);
      const needed = size >= 24 || (size >= 18.66 && style.fontWeight >= 700) ? 3 : 4.5;
      const ratio = (x + 0.05) / (y + 0.05);
      if (ratio < needed) out.push(`"${text.slice(0, 30)}" ${ratio.toFixed(2)}`);
    }
  }
  const wide = document.documentElement.scrollWidth - innerWidth;
  if (wide > 0) out.push('the page scrolls sideways by ' + wide + 'px');
  return out;
}

/** What reaches past the side of its example. */
function cutOff() {
  return [...document.querySelectorAll('[data-preview-canvas]')].flatMap((canvas) => {
    const side = canvas.getBoundingClientRect().right + 1;
    // (a row that scrolls by itself is meant to be wider, and a toast is the window's, not the example's)
    const out = [...canvas.querySelectorAll('*')].find((el) => el.checkVisibility() && !el.closest('.overflow-x-auto:not([data-preview-canvas]), .truncate, .sr-only, .fixed') && el.getBoundingClientRect().right > side);
    return out ? [`<${out.localName}> "${out.textContent.trim().slice(0, 30)}"`] : [];
  });
}

await Promise.all(
  ['light', 'dark'].map(async (scheme) => {
    const phone = scheme === 'dark';
    const c = await b.newContext({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 900 }, reducedMotion: 'reduce', colorScheme: scheme });
    await c.addInitScript((s) => localStorage.setItem('kbach-theme', s), scheme);
    const p = await c.newPage();
    const errors = pageErrors(p);
    for (const page of PAGES) {
      await p.goto(`${BASE}/${page}`, { waitUntil: 'load' });
      await p.waitForTimeout(250);
      const bad = await p.evaluate(faults);
      check(bad.length === 0, `${page}, ${scheme}, ${phone ? 'phone' : 'desktop'}: its examples can be read, nothing past the side ${bad.join(' | ')}`);
    }
    // each screen: the example has its layout, and nothing in it is cut off at the side
    for (const page of ['buttons', 'cards', 'badges-and-alerts', 'nav-bars', 'form-layouts', 'page-sections', 'responsive-design']) {
      await p.goto(`${BASE}/${page}`, { waitUntil: 'networkidle' });
      await p.mouse.move(3, 3);
      for (const screen of ['Phone', 'Tablet', 'Desktop']) {
        for (const button of await p.getByRole('button', { name: screen, exact: true }).all()) await button.click();
        await p.waitForTimeout(200);
        const bad = [...(await p.evaluate(faults)), ...(await p.evaluate(cutOff))];
        check(bad.length === 0, `${page}, ${scheme}, shown on ${screen}: can be read, nothing cut off ${bad.join(' | ')}`);
      }
    }
    check(errors.length === 0, `${scheme}: no errors ${errors.join(' | ')}`);
    await c.close();
  }),
);

const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await p.goto(BASE + '/nav-bars', { waitUntil: 'networkidle' });
const first = p.locator('[data-preview]').first();
const columns = () => first.locator('[data-preview-canvas] header > *').evaluateAll((els) => els.map((e) => e.checkVisibility()).join());
check((await columns()) === 'true,false', 'on a wide window the nav bar shows its links');
await first.getByRole('button', { name: 'Phone', exact: true }).click();
check((await columns()) === 'false,true', 'on Phone it shows its menu button instead');
const pages = p.locator('nav[aria-label=Pages]');
await pages.evaluate((el) => el.scrollIntoView({ block: 'center' }));
await p.waitForTimeout(1200);
// (a click by its place: Playwright's own may scroll the page first)
const press = async (name) => {
  const at = await pages.getByRole('link', { name }).boundingBox();
  await p.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
};
const before = await p.evaluate(() => [scrollY, location.href].join());
const current = () => pages.locator('[aria-current]').textContent();
await press('4');
const four = await current();
await press('Previous');
await p.waitForTimeout(300);
check(four === '4' && (await current()) === '3', 'a link in an example marks itself as the page you are on, and Previous goes one back');
const after = await p.evaluate(() => [scrollY, location.href].join());
check(after === before, `the docs page stays where it is, at the same address (${before} → ${after})`);
await p.goto(BASE + '/form-layouts', { waitUntil: 'networkidle' });
await p.getByPlaceholder('Find a dish').fill('soup');
await p.evaluate(() => (window.__same = true));
await p.keyboard.press('Enter');
await p.waitForTimeout(300);
check((await p.evaluate(() => window.__same)) === true, 'Enter in an example’s form doesn’t load the page again');

await p.goto(BASE + '/menus-and-dialogs', { waitUntil: 'networkidle' });
await p.getByRole('button', { name: 'Options' }).click();
const menu = await p.evaluate(() => {
  const el = document.querySelector('#part-menu');
  const [m, t] = [el, document.querySelector('[popovertarget="part-menu"]')].map((e) => e.getBoundingClientRect());
  return { open: el.matches(':popover-open'), left: Math.abs(m.left - t.left), gap: m.top - t.bottom };
});
check(menu.open && menu.left < 1 && Math.abs(menu.gap - 8) < 1, 'the menu opens 8px under its button, the left edges in line ' + JSON.stringify(menu));
await p.keyboard.press('Escape');
check(!(await p.evaluate(() => document.querySelector('#part-menu').matches(':popover-open'))), 'Esc closes the menu');
const dialog = p.locator('dialog[aria-labelledby=ask-title]');
// (its icons are drawn when it comes near the screen, which writes the example again)
await p.getByRole('button', { name: 'Delete photo' }).scrollIntoViewIfNeeded();
await p.waitForTimeout(700);
await p.getByRole('button', { name: 'Delete photo' }).click();
const box = await dialog.boundingBox();
check(Math.abs(box.x + box.width / 2 - 640) < 10 && Math.abs(box.y + box.height / 2 - 450) < 10, 'the dialog opens in the middle of the window ' + JSON.stringify(box));
await dialog.getByRole('button', { name: 'Keep it' }).click();
await p.waitForTimeout(400);
check(!(await dialog.isVisible()), 'its button closes it');
await p.getByRole('button', { name: 'Open the menu' }).scrollIntoViewIfNeeded();
await p.waitForTimeout(700);
await p.getByRole('button', { name: 'Open the menu' }).click();
await p.waitForTimeout(900);
const drawer = await p.locator('dialog[aria-label=Menu]').boundingBox();
check(drawer.y === 0 && Math.round(drawer.height) === 900 && drawer.x > 900, 'the drawer is as tall as the window, at the right ' + JSON.stringify(drawer));
const drawerAt = () => p.evaluate(() => new Promise((done) => {
  const el = document.querySelector('dialog[aria-label=Menu]');
  const seen = [];
  const start = performance.now();
  requestAnimationFrame(function frame() {
    if (el.checkVisibility()) seen.push(Math.round(el.getBoundingClientRect().x));
    if (performance.now() - start < 700) requestAnimationFrame(frame);
    else done(seen);
  });
}));
const at = await p.evaluate(() => scrollY);
await p.mouse.move(200, 300);
await p.mouse.wheel(0, 400);
await p.waitForTimeout(300);
check((await p.evaluate(() => scrollY)) === at, 'the page behind the drawer stays still');
let moves = drawerAt();
await p.mouse.click(200, 300);
let xs = await moves;
check(xs.length > 5 && xs.at(-1) > 1200 && xs.every((x, i) => !i || x >= xs[i - 1]), 'a click beside the drawer closes it, and it slides out to the right ' + xs.join(' '));
moves = drawerAt();
await p.getByRole('button', { name: 'Open the menu' }).click();
xs = await moves;
check(xs[0] > 1100 && xs.at(-1) < 1000 && xs.every((x, i) => !i || x <= xs[i - 1]), 'it slides in from the right ' + xs.join(' '));
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
await p.locator('summary', { hasText: 'Can I pay with KHQR?' }).click();
check((await p.locator('details[name=questions][open]').count()) === 1, 'only one question is open at a time');

await p.goto(BASE + '/all-classes', { waitUntil: 'networkidle' });
const find = p.getByRole('searchbox', { name: 'Find a class' });
const shown = () => p.$$eval('[data-prose] tbody tr', (rows) => rows.filter((r) => r.checkVisibility()).map((r) => r.cells[0].textContent));
const all = (await shown()).length;
for (const [query, row] of [['p-4', 'p-*'], ['round corners', 'rounded'], ['bg-blue-6', 'bg-*'], ['center', 'mx-*'], ['hide', 'hidden']]) {
  await find.fill(query);
  const rows = await shown();
  check(rows.length < all / 3 && rows.some((r) => r.includes(row)), `"${query}" finds ${row} (${rows.length} of ${all} rows)`);
}
await find.fill('zzzz');
check((await shown()).length === 0 && (await p.getByRole('status').filter({ hasText: 'Nothing found' }).isVisible()), 'a word that is nowhere says so');
await find.fill('');
check((await shown()).length === all, 'an empty box shows everything again');
// the parts with a script: the JavaScript to copy is what runs in the example
const c = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
const q = await c.newPage();
const scriptErrors = pageErrors(q);
const says = async (locator, text, msg) => check(await locator.filter({ hasText: text }).waitFor({ timeout: 6000 }).then(() => true, () => false), msg);

// (an example rises into place and draws its icons when it comes near, which writes it again)
const settle = async (locator) => {
  await locator.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await q.waitForTimeout(1200);
};

await q.goto(BASE + '/buttons', { waitUntil: 'networkidle' });
const save = q.locator('#save');
await settle(save);
await save.click();
check((await save.isDisabled()) && (await save.locator('kb-icon').isVisible()), 'the save button is off and turns while it saves');
await says(save, 'Saved', 'then it says Saved');
check((await save.isEnabled()) && !(await save.locator('kb-icon').isVisible()), 'and can be pressed again');

await q.goto(BASE + '/badges-and-alerts', { waitUntil: 'networkidle' });
await settle(q.getByRole('button', { name: 'Remove Spicy' }));
await q.getByRole('button', { name: 'Remove Spicy' }).click();
check((await q.locator('[data-remove]').count()) === 2 && !(await q.getByRole('button', { name: 'Remove Spicy' }).count()), 'the cross takes its own tag away');
const toast = q.locator('#message');
await settle(q.locator('#copy'));
check(!(await toast.isVisible()), 'the toast is hidden at first');
await q.locator('#copy').click();
await says(toast, 'Link copied', 'the button shows the toast');
await q.waitForTimeout(500);
const corner = await toast.boundingBox();
check(corner.x + corner.width === 1264 && corner.y + corner.height === 884, `the toast is in the corner of the window ${JSON.stringify(corner)}`);
await toast.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
check(!(await toast.isVisible()), 'and it goes by itself');
await q.locator('#copy').click();
await q.waitForTimeout(500);
check(await toast.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.right - 20, r.y + r.height / 2)); }), 'nothing of the docs covers it');
// what the Copy button gives is what the page shows
const code = q.locator('#toast ~ *').filter({ hasText: 'toast.js' }).first();
await code.getByRole('button', { name: /copy/i }).first().click();
check((await q.evaluate(() => navigator.clipboard.readText())).startsWith("const toast = document.querySelector('#message');"), 'the script can be copied');

await q.goto(BASE + '/menus-and-dialogs', { waitUntil: 'networkidle' });
const answer = q.locator('#answer');
await settle(q.getByRole('button', { name: 'Delete photo' }));
await q.getByRole('button', { name: 'Delete photo' }).click();
await q.getByRole('button', { name: 'Delete', exact: true }).click();
await says(answer, 'The photo is gone.', 'the dialog gives its answer to the script');
await q.getByRole('button', { name: 'Delete photo' }).click();
await q.keyboard.press('Escape');
await says(answer, 'The photo is still here.', 'Esc after a Delete is a no');

await q.goto(BASE + '/nav-bars', { waitUntil: 'networkidle' });
const open = () => q.locator('#teapot [role=tabpanel]').evaluateAll((els) => els.filter((el) => el.checkVisibility()).map((el) => el.id).join());
await settle(q.locator('#teapot'));
check((await open()) === 'about', 'the first tab is open');
await q.getByRole('tab', { name: 'Size' }).click();
check((await open()) === 'size', 'a click opens another');
await q.keyboard.press('ArrowRight');
check((await open()) === 'delivery', 'the right arrow opens the next');
await q.keyboard.press('ArrowRight');
check((await open()) === 'about', 'and goes round to the first');
await q.keyboard.press('ArrowLeft');
check((await open()) === 'delivery' && (await q.evaluate(() => document.activeElement.textContent)) === 'Delivery', 'the left arrow goes back');
// another screen writes the example again: its script has to run again
await q.locator('[data-preview]', { has: q.locator('#teapot') }).getByRole('button', { name: 'Phone', exact: true }).click({ timeout: 1000 }).catch(() => {});
await q.getByRole('tab', { name: 'Size' }).click();
check((await open()) === 'size', 'the tabs still work after a screen is picked');

await q.goto(BASE + '/form-layouts', { waitUntil: 'networkidle' });
const field = q.locator('#phone');
const wrong = q.locator('#phone-error');
await settle(field);
await field.fill('012 345 678');
check((await wrong.textContent()) === '' && (await field.getAttribute('aria-invalid')) === 'false', 'the error goes as soon as the number is right');
await field.fill('012');
check((await wrong.textContent()) === '', 'no error while writing');
await field.blur();
check((await wrong.textContent()) !== '', 'it comes when the field is left');

await q.goto(BASE + '/loading-and-empty', { waitUntil: 'networkidle' });
await settle(q.locator('#upload'));
await q.locator('#upload button').click();
check((await q.locator('#percent').textContent()) === '0%', 'the bar starts again');
await says(q.locator('#percent'), '100%', 'and gets to 100%');
check((await q.locator('#upload [role=progressbar]').getAttribute('aria-valuenow')) === '100', 'a screen reader hears it too');
check(scriptErrors.length === 0, 'no errors from the scripts ' + scriptErrors.join(' | '));
await b.close();

// the drawer slides both ways in the other browsers too
await Promise.all([firefox, webkit].map(async (type) => {
  const other = await type.launch();
  const q = await other.newPage({ viewport: { width: 1280, height: 900 } });
  await q.goto(BASE + '/menus-and-dialogs', { waitUntil: 'load' });
  const opener = q.getByRole('button', { name: 'Open the menu' });
  await opener.scrollIntoViewIfNeeded();
  await q.waitForTimeout(1200);
  const ran = () => q.evaluate(() => {
    window.__ran = [];
    document.querySelector('dialog[aria-label=Menu]').addEventListener('transitionend', (e) => window.__ran.push(e.propertyName));
  });
  await ran();
  await opener.click();
  await q.waitForTimeout(700);
  await q.keyboard.press('Escape');
  await q.waitForTimeout(700);
  const moved = await q.evaluate(() => window.__ran.filter((name) => name === 'transform').length);
  check(moved === 2, `${type.name()}: the drawer slides in and out (${moved} of 2)`);
  check(!(await q.locator('dialog[aria-label=Menu]').isVisible()), `${type.name()}: and is gone when it's closed`);
  await other.close();
}));
finish();
