// The playground suggests Kbach's icon names, looks and animations inside the quotes, in every
// kind of page: React and React Native from the package's types, HTML from html-tags.json.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { menu } from './studio.js';

const encode = (t) => Buffer.from(t, 'utf-8').toString('base64url');
const page = '<!doctype html>\n<html lang="en">\n  <head>\n    <title>Icons</title>\n  </head>\n  <body>\n    <div id="root"></div>\n  </body>\n</html>\n';
const app = (from) => `import { Icon } from '${from}';\n\nexport default function App() {\n  return <Icon name="" />;\n}\n`;

const b = await chromium.launch();
const all = [];
await Promise.all(
  [
    ['React, .tsx', app('@kbach/icons/react'), '&lang=ts&mode=react'],
    ['React, .jsx', app('@kbach/icons/react'), '&mode=react'],
    ['React Native, .tsx', app('@kbach/icons/react-native'), '&lang=ts&mode=native'],
    ['React Native, .jsx', app('@kbach/icons/react-native'), '&mode=native'],
  ].map(async ([kind, code, rest]) => {
    const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
    const errors = pageErrors(p);
    await p.goto('http://localhost:5176/playground?icons#code=' + encode(page) + '&js=' + encode(code) + rest, { waitUntil: 'networkidle' });
    await menu(p, 'autorun');
    await p.waitForTimeout(7000);
    const offered = async (typed) => {
      await p.keyboard.type(typed, { delay: 60 });
      await p.waitForSelector('.cm-tooltip-autocomplete li', { timeout: 6000 }).catch(() => {});
      await p.waitForTimeout(400);
      const list = await p.$$eval('.cm-tooltip-autocomplete li', (ls) => ls.map((l) => l.textContent));
      await p.keyboard.press('Escape');
      return list;
    };
    await p.click('.cm-editor:visible .cm-line:has-text("return <Icon")');
    await p.keyboard.press('End');
    for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowLeft'); // " />;" and the quote
    const names = await offered('hea');
    all.push([names.some((o) => o.includes('heart')) && names.some((o) => o.includes('headphones')), `${kind}: name="hea" offers ${names.slice(0, 4).join(', ')}`]);
    await p.keyboard.press('ArrowRight');
    await p.keyboard.type(' variant=""');
    await p.keyboard.press('ArrowLeft');
    const looks = await offered('so');
    all.push([looks.some((o) => o.includes('solid')), `${kind}: variant="so" offers ${looks.slice(0, 3).join(', ')}`]);
    all.push([errors.length === 0, `${kind}: no page errors (${errors})`]);
  }),
);
for (const [ok, text] of all) check(ok, text);
await b.close();
finish();
