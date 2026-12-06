// Variant groups and compose in the playground (2026-12-01, the user: "what about playground"),
// in real Chromium. Until then a group got no CSS in the preview and the checks called its pieces
// unknown ("hover:(bg-blue-7", "underline)"), with a Fix all that would break the code.
//
// - a group in index.html is written as its flat classes in the preview, and styled
// - a group a script writes while the page runs is flattened before it paints, and styled
// - the checks: a valid group has no warning; a typo inside one is flagged, and Fix all fixes it
//   where it's written, keeping the group
// - a compose name from kbach.config.js gets its classes' CSS
import { chromium } from 'playwright';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
const errors = [];
p.on('pageerror', (e) => !/about:srcdoc/.test(e.stack || '') && errors.push(e.message));
await p.goto('http://localhost:5176/playground', { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content');
await p.waitForTimeout(1200);

const ed = '.cm-editor:visible .cm-content';
const shown = () => p.evaluate(() => [...document.querySelectorAll('.cm-editor:not(.hidden) .cm-line')].filter((l) => l.offsetParent).map((l) => l.textContent).join('\n'));
const tab = (name) => p.click('button[role="tab"]:has-text("' + name + '")');
const frame = () => p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
const inCanvas = async (fn, arg) => {
  for (let i = 0; i < 60; i++) {
    try {
      return await frame().evaluate(fn, arg);
    } catch {
      await p.waitForTimeout(100);
    }
  }
};
const warnings = async () => Number(((await p.locator('section[aria-label="Code"] > div:last-of-type').first().innerText()).match(/⚠\s*(\d+)/) || [0, 0])[1]);

// the example's own <head> (kbach.config.js, then the CDN script) kept, a new body
await tab('index.html');
await p.waitForTimeout(300);
const head = /<head>[\s\S]*?<\/head>/.exec(await shown())[0];
await tab('script');
await p.fill(ed, "document.getElementById('later').className = 'p-6 hover:(bg-rose-6 underline)';\n");
await tab('index.html');
// (the preview is about 765px wide: sm: applies, md: doesn't)
const body =
  '<button id="g" class="p-4 hover:(bg-blue-7 underline) sm:(p-8 text-xl)">grouped</button>\n' +
  '<p id="later">added by the script</p>\n' +
  '<script src="script.js"></script>';
await p.fill(ed, '<!doctype html>\n<html>\n' + head + '\n<body>\n' + body + '\n</body>\n</html>');
await p.waitForTimeout(3000);

const got = await inCanvas(() => {
  const css = [...document.styleSheets].map((s) => { try { return [...s.cssRules].map((r) => r.cssText).join('\n'); } catch { return ''; } }).join('\n');
  const g = document.getElementById('g');
  const later = document.getElementById('later');
  return {
    gClass: g.className,
    gPadding: getComputedStyle(g).paddingTop,
    // (the selectors as CSS writes them: .hover\:bg-blue-7)
    hoverRule: css.includes('hover\\:bg-blue-7'),
    laterClass: later.className,
    laterPad: getComputedStyle(later).paddingTop,
    laterHover: css.includes('hover\\:bg-rose-6'),
  };
});
check(got?.gClass === 'p-4 hover:bg-blue-7 hover:underline sm:p-8 sm:text-xl', 'HTML: a group in index.html is its flat classes in the preview (' + got?.gClass + ')');
check(got?.hoverRule && got?.gPadding === '32px', 'HTML: and they are styled, the hover rule is there and sm:p-8 applies (' + got?.gPadding + ')');
check(got?.laterClass === 'p-6 hover:bg-rose-6 hover:underline' && got?.laterPad === '24px' && got?.laterHover, 'HTML: a group the script writes is flattened and styled (' + got?.laterClass + ', ' + got?.laterPad + ')');
check((await warnings()) === 0, 'a valid group has no warning (' + (await warnings()) + ')');

// a Tailwind shade inside a group: flagged, and Fix all writes the fix inside the group
await p.fill(ed, '<!doctype html>\n<html>\n' + head + '\n<body>\n<button class="p-4 hover:(bg-blue-500 underline)">x</button>\n</body>\n</html>');
await p.waitForTimeout(1500);
check((await warnings()) === 1, 'a typo inside a group is one warning (' + (await warnings()) + ')');
// (the status bar's button: "Fix all N", or "Fix 1 class" for one)
await p.click('section[aria-label="Code"] button:text-matches("^Fix (all|1 class)")', { timeout: 5000 });
await p.waitForTimeout(800);
const fixed = await shown();
check(fixed.includes('class="p-4 hover:(bg-blue-6 underline)"'), 'Fix all fixes it where it is written, keeping the group (' + (/class="[^"]*"/.exec(fixed.split('<body>')[1] ?? '')?.[0] ?? '') + ')');


// --- React: App.jsx's className with a group, and a compose name from kbach.config.js (React
// mode's CSS is the playground's own engine, the beta; an HTML page's is the CDN script's
// latest, which has compose from 1.1.1 on)
await p.click('[role="group"][aria-label="Kind of page"] button:has-text("React")');
// the page was changed above, so it asks first (ConfirmDialog, 2026-12-05): yes
await p.locator('[role="alertdialog"] button').last().click();
await p.waitForTimeout(2500);
await tab('kbach.config.js');
await p.fill(ed, "module.exports = {\n  darkMode: 'class',\n  compose: { btn: 'rounded-lg bg-blue-6 px-4 py-2 text-white' },\n};\n");
await tab('App.jsx');
await p.fill(ed, "export default function App() {\n  return (\n    <main>\n      <div id=\"c\" className=\"btn\">compose</div>\n      <p id=\"r\" className=\"hover:(bg-blue-7 underline) sm:(p-6)\">group</p>\n    </main>\n  );\n}\n");
await p.waitForTimeout(3500);
const rx = await inCanvas(() => {
  const c = document.getElementById('c');
  const r = document.getElementById('r');
  return c && r ? { cBg: getComputedStyle(c).backgroundColor, cPad: getComputedStyle(c).paddingLeft, rClass: r.className, rPad: getComputedStyle(r).paddingTop } : null;
});
check(rx?.cBg === 'rgb(59, 130, 246)' && rx?.cPad === '16px', 'React: a compose name from kbach.config.js gets its classes (' + JSON.stringify(rx) + ')');
check(rx?.rClass === 'hover:bg-blue-7 hover:underline sm:p-6' && rx?.rPad === '24px', "React: a group in a className is React's element with its flat classes, styled (" + rx?.rClass + ', ' + rx?.rPad + ')');
check((await warnings()) === 0, 'React: no warning for the group or the compose name (' + (await warnings()) + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
