// With Inspect on, a drag scrolls a phone or a tablet as it does without it, and picks nothing; a click
// still picks, and the page itself gets neither. In Chromium and Firefox, in the three kinds.
import { chromium, firefox } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = process.env.BASE || 'http://localhost:5176';
const PANEL = 'aside[aria-label="Inspect"]';

async function kind(b, name, mode, size) {
  const what = `${name} ${mode} ${size}`;
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  const errors = pageErrors(p);
  await p.goto(`${BASE}/playground#example=ledger&mode=${mode}`, { waitUntil: 'networkidle' });
  await p.click(`[role="group"][aria-label="Size"] button:text-is("${size}")`);
  await p.waitForTimeout(3000);
  await p.click('section[aria-label="Result"] button:text-is("Inspect")');
  await p.waitForSelector(PANEL);
  await p.waitForTimeout(500);
  const el = await p.locator('iframe[title="Playground canvas"]').elementHandle();
  const canvas = await el.contentFrame();
  const box = await el.boundingBox();
  // how far the page, or the app's own ScrollView, is scrolled
  const at = () => canvas.evaluate(() => Math.round(Math.max(scrollY, ...[...document.querySelectorAll('*')].map((e) => (e.scrollHeight > e.clientHeight + 200 && e.clientHeight > 300 ? e.scrollTop : 0)))));
  const title = () => p.locator(PANEL + ' h2').innerText();
  const drag = async (dy, hold) => {
    const x = box.x + box.width / 2;
    const y = box.y + box.height * 0.6;
    await p.mouse.move(x, y);
    await p.mouse.down();
    for (let i = 1; i <= 10; i++) {
      await p.mouse.move(x, y + (dy * i) / 10);
      await p.waitForTimeout(16);
    }
    if (hold) await p.waitForTimeout(150);
    await p.mouse.up();
    await p.waitForTimeout(hold ? 250 : 900);
  };
  const before = await title();
  await drag(-200, true);
  const one = await at();
  check(one > 150, `${what}: a drag scrolls it (${one})`);
  check((await title()) === before, `${what}: and picks nothing (${await title()})`);
  await drag(-150, false);
  const two = await at();
  check(two > one + 150, `${what}: a flick carries on (${one} → ${two})`);
  await drag(120, true);
  check((await at()) < two, `${what}: and back (${await at()})`);
  // out of the screen, and let go there: the drag ends with it
  const from = await at();
  await drag(-(box.height * 0.6 + 60), true);
  const out = await at();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 60);
  await p.waitForTimeout(200);
  check(out > from && (await at()) === out, `${what}: let go outside the screen, it stops there (${from} → ${out})`);
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForTimeout(400);
  check((await title()) !== before && (await at()) === out, `${what}: a click still picks (${(await title()).replace(/\s+/g, ' ')})`);
  check(errors.length === 0, `${what}: no page errors ` + JSON.stringify(errors));
  await p.context().close();
}

for (const type of [chromium, firefox]) {
  const b = await type.launch();
  await Promise.all([kind(b, type.name(), 'html', 'Phone'), kind(b, type.name(), 'react', 'Tablet'), kind(b, type.name(), 'native', 'Phone')]);
  await b.close();
}
finish();
