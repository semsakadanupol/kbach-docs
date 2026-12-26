// A shadow, ring, transform or filter stays on its own element, in a real browser with the real
// engine: a child with a class of the same kind doesn't draw its parent's part again.
import { chromium, firefox, webkit } from 'playwright';
import { check, finish } from './check.js';

const BASE = 'http://localhost:5176';
for (const browser of [chromium, firefox, webkit]) {
  const b = await browser.launch();
  const p = await b.newPage();
  // a plain page of its own, on the site's address
  await p.route('**/uninherited.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><script src="/kbach/kbach.js"></script>
        <div class="shadow-2xl translate-x-4 blur-sm"><p id="child" class="ring-1 translate-y-1 brightness-50">x</p></div><p id="alone" class="ring-1 translate-y-1 brightness-50">x</p>`,
    }),
  );
  await p.goto(BASE + '/uninherited.html');
  const style = (id) => p.locator('#' + id).evaluate((n) => (({ boxShadow, transform, filter }) => ({ boxShadow, transform, filter }))(getComputedStyle(n)));
  await p.waitForFunction(() => getComputedStyle(document.getElementById('alone')).boxShadow !== 'none', null, { timeout: 15000 }).catch(() => {});
  const [child, alone] = [await style('child'), await style('alone')];
  check(alone.boxShadow !== 'none' && JSON.stringify(child) === JSON.stringify(alone), browser.name() + ': a child looks the same in a shadowed, moved, blurred box as alone' + (JSON.stringify(child) === JSON.stringify(alone) ? '' : ' ' + JSON.stringify({ child, alone })));
  await b.close();
}
finish();
