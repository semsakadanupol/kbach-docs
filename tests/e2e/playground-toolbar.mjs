// The preview's toolbar fits at every width: two rows at most, one where there's room,
// and no button outside it or on top of another.
import { chromium } from 'playwright';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const b = await chromium.launch();
// split: how much of a desktop the code takes, in percent
const CASES = [{ w: 320 }, { w: 480 }, { w: 768 }, { w: 1024, split: 25 }, { w: 1024, split: 75 }, { w: 1440, split: 45 }, { w: 1920, split: 75 }];
for (const { w, split = 45 } of CASES) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  await p.addInitScript((s) => {
    localStorage.setItem('kbach-playground-panes', 'left');
    localStorage.setItem('kbach-playground-split', String(s));
  }, split);
  await p.goto('http://localhost:5176/playground');
  await p.getByText('Loading the playground…').waitFor({ state: 'detached' });
  await p.waitForSelector('section:has(iframe) > div:first-child button');
  await p.waitForTimeout(300); // the toolbar lays out again once its width is known
  const r = await p.evaluate(() => {
    const out = document.querySelector('section:has(iframe)');
    const bar = out.firstElementChild;
    const br = bar.getBoundingClientRect();
    const btns = [...bar.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect());
    return {
      rows: new Set(btns.map((x) => Math.round(x.top))).size,
      inner: out.clientWidth,
      outside: btns.some((x) => x.left < br.left - 0.5 || x.right > br.right + 0.5),
      overlap: btns.some((a, i) => btns.some((c, j) => j > i && a.left < c.right - 0.5 && c.left < a.right - 0.5 && a.top < c.bottom - 0.5 && c.top < a.bottom - 0.5)),
      sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  const oneRow = w >= 1024 && r.inner >= 43 * 16; // the width its container queries ask for
  check((oneRow ? r.rows === 1 : r.rows <= 2) && !r.outside && !r.overlap && !r.sideways, `${w}px${w >= 1024 ? ', code ' + split + '%' : ''}: ${r.rows} row(s) ${JSON.stringify(r)}`);
  await p.close();
}
await b.close();
process.exit(failures ? 1 : 0);
