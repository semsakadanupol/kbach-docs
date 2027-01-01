// No keyboard shortcut shows on a phone or tablet: there's no Ctrl, Alt or Esc to press. Checked in
// the text on screen, in titles and in CSS-drawn text, on the pages, in the search box and in the
// playground. A computer still shows them, even in a phone-narrow window.
import { chromium } from 'playwright';
import { check, finish } from './check.js';
import { menu, menuEntries } from './studio.js';

const BASE = process.env.BASE ?? 'http://localhost:5176';
const b = await chromium.launch();

/** Every key named on screen, outside the code being edited. */
const keys = (p) =>
  p.evaluate(() => {
    const KEY = /\bCtrl\b|\bAlt\+|\bShift\+|\bEsc\b|⌘|keyboard shortcut/i;
    const found = [];
    for (const e of document.querySelectorAll('body *')) {
      if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('.cm-content, script, style')) continue;
      const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join('');
      for (const text of [own, e.getAttribute('title'), e.getAttribute('aria-label'), getComputedStyle(e, '::after').content]) if (text && KEY.test(text)) found.push(text.trim().slice(0, 80));
    }
    return found;
  });

const open = async (w, h, touch) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  return ctx.newPage();
};
const playground = async (p) => {
  await p.goto(BASE + '/playground', { waitUntil: 'networkidle' });
  await p.getByText('Loading the playground…').waitFor({ state: 'detached' });
};

for (const [w, h, name] of [[390, 844, 'phone'], [820, 1180, 'tablet'], [1366, 1024, 'large tablet']]) {
  const p = await open(w, h, true);
  for (const path of ['/', '/utility-classes']) {
    await p.goto(BASE + path, { waitUntil: 'networkidle' });
    check((await keys(p)).length === 0, name + ', ' + path + ': no key is named ' + JSON.stringify(await keys(p)));
    await p.locator('header button:has-text("Search"), header button[aria-label^="Search"]').locator('visible=true').first().click();
    const box = p.locator('[role="dialog"][aria-label="Search"]');
    await box.waitFor();
    const size = await box.locator('button[aria-label="Close search"]').boundingBox();
    check((await keys(p)).length === 0 && size?.width >= 43.9 && size.height >= 43.9 && size.x + size.width <= w, name + ', ' + path + ': the search box names no key, and has a button to close it ' + JSON.stringify([await keys(p), size]));
    await box.locator('button[aria-label="Close search"]').click();
    await box.waitFor({ state: 'detached' });
  }

  await playground(p);
  const bar = p.locator('nav[aria-label="Playground view"]');
  const seen = async (what) => { const k = await keys(p); check(k.length === 0, name + ', playground, ' + what + ': no key is named ' + JSON.stringify(k)); };
  await seen('the result');
  await menu(p, 'autorun');
  await p.getByText('The result waits for Run').waitFor({ state: 'attached' });
  // (one view at a time, with a bar to switch, on a phone and an upright tablet)
  const oneView = await bar.isVisible();
  if (oneView) await bar.locator('button:has-text("Code")').click();
  await p.waitForSelector('.cm-content:visible');
  check(!(await p.getByText(/Ctrl/).isVisible().catch(() => false)), name + ': the message about it names no key');
  await seen('the code, waiting for Run');
  if (oneView) await bar.locator('button:has-text("Result")').click();
  await menu(p, 'edit');
  await p.getByText('Pick something in the result').waitFor();
  await seen('editing');
  await p.click('aside[aria-label="Inspect"] button:text-is("Done")');
  await p.click('button:text-is("Menu")');
  await p.waitForSelector('[role="dialog"][aria-label="Menu"]');
  await seen('the menu');
  await p.keyboard.press('Escape');
  await p.waitForSelector('[role="dialog"][aria-label="Menu"]', { state: 'detached' });
  await menu(p, 'console');
  await p.waitForSelector('button:has-text("Clear"):visible');
  await seen('the console');

  // a whole page pasted: an Undo button, as there is no Ctrl+Z to name
  if (oneView) await bar.locator('button:has-text("Code")').click();
  // (the lines drawn: the editor draws those near the view, so one more or less at the end)
  const code = () => p.$eval('.cm-content', (c) => [...c.querySelectorAll('.cm-line')].map((l) => l.textContent));
  await p.click('.cm-foldPlaceholder'); // (the head is folded, and comes back open)
  await p.waitForTimeout(200);
  const before = await code();
  await p.$eval('.cm-content', (c) => {
    const data = new DataTransfer();
    data.setData('text/plain', '<!doctype html>\n<html>\n<head><title>Pasted</title></head>\n<body><p>pasted page</p></body>\n</html>');
    c.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await p.waitForFunction(() => document.querySelector('.cm-content').textContent.includes('pasted page'));
  await seen('a page pasted');
  await p.click('[role="status"] button:has-text("Undo")');
  await p.waitForFunction(() => !document.querySelector('.cm-content').textContent.includes('pasted page'));
  const after = await code();
  const both = Math.min(before.length, after.length);
  // (a phone's lines wrap to its width, so fewer are drawn)
  check(both > 8 && before.slice(0, both).join('\n') === after.slice(0, both).join('\n'), name + ': Undo in the message brings the replaced page back');
  await p.context().close();
}

for (const w of [1440, 390]) {
  const p = await open(w, 900, false);
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  if (w > 1280) check((await keys(p)).some((k) => /Ctrl K/.test(k)), 'computer, ' + w + 'px: the search button shows its keys');
  await p.keyboard.press('Control+k');
  const box = p.locator('[role="dialog"][aria-label="Search"]');
  await box.waitFor();
  check((await box.locator('kbd:has-text("Esc")').isVisible()) && !(await box.locator('button[aria-label="Close search"]').isVisible()), 'computer, ' + w + 'px: the search box says Esc, with no extra button');
  await playground(p);
  if (w < 640) await p.click('nav[aria-label="Playground view"] button:has-text("Code")');
  await p.waitForSelector('.cm-content:visible');
  check((await menuEntries(p)).some((i) => i.id === 'keys'), 'computer, ' + w + 'px: the menu has Keyboard shortcuts');
  check((await p.getAttribute('button:has-text("Format"):visible', 'title')).includes('Shift+Alt+F'), 'computer, ' + w + 'px: Format names its keys');
  await p.context().close();
}
await b.close();
finish();
