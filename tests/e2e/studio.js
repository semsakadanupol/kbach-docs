// The playground's controls, for the suites that use them on the way to what they test. (A .js
// file, so run.mjs doesn't treat it as a suite.)

/** The Inspect button over the result. */
export const INSPECT = 'section[aria-label="Result"] button:text-is("Inspect")';

/** Opens the menu and picks an entry by its id: 'reload', 'dark', 'wrap', 'layout-top' … (Playground.tsx, menuItems). */
export async function menu(p, id) {
  await p.click('button:text-is("Menu")');
  await p.click('[role="dialog"][aria-label="Menu"] #menu-' + id);
  await p.waitForSelector('[role="dialog"][aria-label="Menu"]', { state: 'detached' });
}

/** The menu's entries, as { id, text }. It's closed again after. */
export async function menuEntries(p) {
  await p.click('button:text-is("Menu")');
  const items = await p.$$eval('[role="dialog"][aria-label="Menu"] [role="option"]', (els) => els.map((e) => ({ id: e.id.replace('menu-', ''), text: e.textContent.trim() })));
  await p.keyboard.press('Escape');
  await p.waitForSelector('[role="dialog"][aria-label="Menu"]', { state: 'detached' });
  return items;
}

/** Shows or hides every file of the project (the Explorer). */
export async function allFiles(p, shown = true) {
  const button = p.locator('button[aria-label="All files"]');
  if (((await button.getAttribute('aria-pressed')) === 'true') !== shown) await button.click();
  await p.waitForSelector('nav[aria-label="Explorer"]', { state: shown ? 'visible' : 'detached' });
}

/** Opens a file of the project by its name or path, from its tab or, without one, from the file list. */
export async function openFile(p, name) {
  const tab = p.locator('[role="tablist"][aria-label="Files"] [role="tab"]', { hasText: name }).first();
  if (await tab.isVisible()) await tab.click();
  else {
    await p.click('button:text-is("Menu")');
    await p.click('#menu-go-file');
    await p.locator('[role="dialog"][aria-label="Go to a file"] [role="option"]', { hasText: name }).first().click();
    await p.waitForSelector('[role="dialog"]', { state: 'detached' });
  }
}

/** What the line under the code says is wrong: 'No problems', '2 problems' … */
export const problemsText = (p) => p.$$eval('section[aria-label="Code"] > div:last-of-type *', (els) => els.map((e) => e.textContent.trim()).find((t) => /^(No|\d+) problems?$/.test(t)) ?? '');

/** The open tabs' files, as paths in the project; and the one shown. */
export const tabPaths = (p) => p.$$eval('[role="tablist"][aria-label="Files"] [role="tab"]', (els) => els.map((e) => e.dataset.path));
export const activeTabPath = (p) => p.$eval('[role="tablist"][aria-label="Files"] [role="tab"][aria-selected="true"]', (e) => e.dataset.path);

/** Has the playground open with every file of the project shown (as it remembers), in pages made after this. */
export const withAllFiles = (ctx) =>
  ctx.addInitScript(() => {
    try {
      if (localStorage.getItem('kbach-playground-explorer') === null) localStorage.setItem('kbach-playground-explorer', '1');
    } catch {
      // the result's own page has no storage
    }
  });

/** Waits until the result stands still: opening Inspect takes room from it, and it's drawn smaller. */
export async function resultStill(p) {
  const box = () => p.locator('iframe[title="Playground canvas"]').boundingBox().then(JSON.stringify);
  for (let last = '', now = await box(); last !== now; now = await box()) {
    last = now;
    await p.waitForTimeout(150);
  }
}
