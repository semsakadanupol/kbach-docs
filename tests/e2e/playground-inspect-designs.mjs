// Every element of the three designs, in HTML, React and React Native, looked at in the Inspect panel:
// each class it lists is a real one (a group such as sm:(text-8xl leading-none) is its classes, not
// its pieces), and a className written once, with a group or without, can be changed from there.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = process.env.BASE || 'http://localhost:5176';
const PANEL = 'aside[aria-label="Inspect"]';
const b = await chromium.launch();

async function design(id, mode) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errors = pageErrors(p);
  await p.goto(`${BASE}/playground#example=${id}&mode=${mode}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000);
  await p.click('section[aria-label="Result"] button:text-is("Inspect")');
  await p.waitForSelector(PANEL);
  const canvas = p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
  const seen = new Set();
  const unknown = new Set();
  const locked = new Set();
  // a phone's layout, then a wide one: some parts are drawn in one of them only
  for (const size of ['Phone', mode === 'native' ? 'Tablet' : 'Desktop']) {
    await p.click(`[role="group"][aria-label="Size"] button:text-is("${size}")`);
    await p.waitForTimeout(700);
    // one element for each class list, as the way to it from <body>
    const places = await canvas.evaluate(() => {
      const lists = new Map();
      for (const el of document.body.querySelectorAll('*')) {
        const cls = el.getAttribute(document.querySelector('[data-kbclass]') ? 'data-kbclass' : 'class');
        if (!cls?.trim() || lists.has(cls)) continue;
        const trail = [];
        for (let n = el; n !== document.body; n = n.parentElement) trail.unshift({ tag: n.tagName.toLowerCase(), n: [...n.parentElement.children].filter((c) => c.tagName === n.tagName).indexOf(n) });
        lists.set(cls, trail);
      }
      return [...lists];
    });
    for (const [cls, trail] of places) {
      if (seen.has(cls)) continue;
      seen.add(cls);
      const got = await p.evaluate(
        async ([t, sel]) => {
          document.querySelector('iframe[title="Playground canvas"]').contentWindow.postMessage({ type: 'inspect-trail', trail: t, kb: 'kbach-playground' }, '*');
          await new Promise((r) => setTimeout(r, 45));
          const panel = document.querySelector(sel);
          return {
            odd: [...panel.querySelectorAll('li')].filter((li) => /unknown|→/.test(li.textContent)).map((li) => li.textContent),
            locked: !panel.querySelector('input[aria-label^="Add a class"]'),
          };
        },
        [trail, PANEL],
      );
      got.odd.forEach((o) => unknown.add(o));
      if (got.locked) locked.add(cls);
    }
  }
  const name = id + ' ' + mode;
  if (mode === 'native') {
    // a box with no classes of its own: none are listed, and its name in the path is plain
    await p.evaluate(() => document.querySelector('iframe[title="Playground canvas"]').contentWindow.postMessage({ type: 'inspect-trail', trail: [{ tag: 'div', n: 0 }, { tag: 'div', n: 0 }], kb: 'kbach-playground' }, '*'));
    await p.waitForTimeout(300);
    const text = await p.locator(PANEL).innerText();
    check(/No classes yet/.test(text) && !/css-|\br-/.test(text), name + ': the names react-native-web makes aren’t shown as classes');
  }
  check(seen.size > 20 && unknown.size === 0, `${name}: every class of its ${seen.size} class lists is a real one ` + JSON.stringify([...unknown]));
  console.log('     ' + name + ': ' + locked.size + ' can only be changed in the code' + (process.env.LOCKED ? '\n       ' + [...locked].join('\n       ') : ''));
  check(errors.length === 0, name + ': no page errors ' + JSON.stringify(errors));
  await p.context().close();
}

const jobs = ['atelier', 'ledger', 'tempo'].flatMap((id) => ['html', 'react', 'native'].map((mode) => [id, mode]));
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await design(...jobs.shift()); }));
await b.close();
finish();
