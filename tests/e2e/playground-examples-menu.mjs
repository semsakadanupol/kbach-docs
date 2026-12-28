// The playground's designs (the header's design name, the gallery and its pictures, picking one,
// Blank page), the edited mark and starting again, long lines and the right-edge gap, in real Chromium.
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import folders from '../../scripts/example-folder.cjs';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { menu, openFile } from './studio.js';

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
const p = await ctx.newPage();
const errors = pageErrors(p);
await p.goto('http://localhost:5176/playground', { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content >> visible=true');
await p.waitForTimeout(800);
const firstLine = () => p.$eval('.cm-line', (l) => l.textContent);
// the header's example name (the gallery button)
const label = () => p.$eval('button[aria-haspopup="dialog"] .truncate.font-semibold', (e) => e.textContent.trim());
const edited = () => p.$('[aria-label="(edited)"]');
// a page of the reader's own asks before it's replaced (ConfirmDialog): say yes
const answer = async () => {
  const yes = p.locator('[role="alertdialog"] button').last();
  if (await yes.waitFor({ state: 'visible', timeout: 800 }).then(() => true, () => false)) await yes.click();
};

// 1. the header names the example; the gallery lists every one, with its pictures
const examples = folders.listExamples(fileURLToPath(new URL('../../content/playground/', import.meta.url)));
check((await label()) === 'Atelier Nord', 'the header names the example the page starts from: ' + (await label()));
const names = examples.map((e) => e.id + '-' + e.kind);
const missing = names.filter((name) => !existsSync(new URL('../../public/playground/' + name + '.jpg', import.meta.url)) || !existsSync(new URL('../../public/playground/' + name + '-dark.jpg', import.meta.url)));
check(names.length === 9 && missing.length === 0, names.length + ' examples (three designs in three kinds), each with a light and a dark picture (scripts/example-thumbnails.mjs)' + (missing.length ? ', missing: ' + missing : ''));
await p.click('button[aria-haspopup="dialog"]');
await p.waitForSelector('[role="dialog"][aria-label="Designs"]');
await p.waitForTimeout(600);
const cards = await p.$$eval('[role="dialog"] ul li button:not(:has-text("Blank page"))', (bs) => bs.map((b) => b.textContent));
const pictures = await p.$$eval('[role="dialog"] img', (imgs) => (imgs.forEach((i) => i.scrollIntoView()), Promise.all(imgs.filter((i) => i.offsetParent).map((i) => i.complete || new Promise((r) => (i.onload = i.onerror = r)))).then(() => imgs.filter((i) => i.offsetParent).map((i) => i.complete && i.naturalWidth > 0))));
check(cards.length === 3 && pictures.length === 3 && pictures.every(Boolean), 'the gallery lists all three designs for the open kind (HTML), each with its picture loaded (' + cards.length + ' cards, ' + pictures.filter(Boolean).length + ' pictures)');
check(!!(await p.$('[role="dialog"] button[aria-current="true"]:has-text("Open now")')), 'the open example is marked "Open now"');
// every card says what it shows, and they're all one height (the hint is two lines at most)
const sizes = await p.$$eval('[role="dialog"] ul li button:not(:has-text("Blank page"))', (bs) => bs.map((b) => ({ h: Math.round(b.getBoundingClientRect().height), hint: b.querySelector('.line-clamp-3')?.textContent.trim() ?? '' })));
const heights = sizes.map((x) => x.h);
check(sizes.every((x) => x.hint) && Math.max(...heights) - Math.min(...heights) <= 1, 'every card has a description, and every card is the same height (' + [...new Set(heights)].join(', ') + 'px)');
await p.click('[role="dialog"] ul button:has-text("Tempo")');
await p.waitForTimeout(1500);
const canvasFrame = () => p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
const songs = await canvasFrame().evaluate(() => document.querySelectorAll('track-list li').length);
check(!(await p.$('[role="dialog"]')) && (await label()) === 'Tempo' && songs === 7, 'picking Tempo closes the gallery and opens it, its components drawn (header: ' + (await label()) + ', ' + songs + ' songs)');
await p.click('button[aria-haspopup="dialog"]');
await p.click('[role="dialog"] button:has-text("Blank page") >> visible=true');
await p.waitForTimeout(800);
const starterHeading = () => canvasFrame().evaluate(() => document.querySelector('h1')?.textContent.trim() ?? '');
check((await label()) === 'Your page' && (await starterHeading()) === 'Write something here', 'Blank page opens a new page with "Write something here" to type over (header: ' + (await label()) + ')');

// 1c. HTML or React: on an untouched example the header's switch opens the same design in that kind,
// App.jsx first; the gallery's "Examples for" picks the kind it lists; a share link keeps the mode
await p.goto('about:blank');
await p.goto('http://localhost:5176/playground?mode-switch', { waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content >> visible=true');
await p.waitForTimeout(1000);
const tabs = () => p.$$eval('[aria-label="Files"] [role="tab"]', (b) => b.map((x) => x.textContent.trim()).filter(Boolean));
await p.click('[role="group"][aria-label="Kind of page"] button:has-text("React")');
await p.waitForTimeout(3500);
const reactRoot = await canvasFrame().evaluate(() => document.getElementById('root')?.children.length ?? 0);
check((await label()) === 'Atelier Nord' && /App\.jsx/.test((await tabs())[0]) && reactRoot > 0 && !(await edited()), 'React opens the same design as a React app, App.jsx first, untouched (' + (await label()) + ', ' + (await tabs())[0] + ')');
await p.click('[role="group"][aria-label="Kind of page"] button:has-text("HTML")');
await p.waitForTimeout(1500);
check((await label()) === 'Atelier Nord' && /index\.html/.test((await tabs())[0]), 'and HTML opens its HTML version again (' + (await label()) + ', ' + (await tabs())[0] + ')');
await p.click('button[aria-haspopup="dialog"]');
await p.waitForSelector('[role="dialog"][aria-label="Designs"]');
check((await p.$eval('[role="dialog"] [aria-label="Designs for"] [aria-pressed="true"]', (b) => b.textContent)) === 'HTML', 'the gallery opens on the kind of page open now');
await p.click('[role="dialog"] [aria-label="Designs for"] button:has-text("React")');
await p.click('[role="dialog"] ul button:has-text("Tempo")');
await p.waitForTimeout(3500);
check((await label()) === 'Tempo' && /App\.jsx/.test((await tabs())[0]) && (await canvasFrame().evaluate(() => document.getElementById('root')?.children.length ?? 0)) > 0, 'with Examples for React, a React example opens, App.jsx first (' + (await label()) + ', ' + (await tabs())[0] + ')');
// Blank page: the last card, in the kind "Designs for" picks; and in the menu
await p.click('button[aria-haspopup="dialog"]');
await p.waitForSelector('[role="dialog"][aria-label="Designs"]');
const lastCard = await p.$$eval('[role="dialog"] ul li button', (bs) => bs.at(-1).textContent);
check(/Blank page/.test(lastCard) && /App\.jsx/.test(lastCard), "the gallery's last card is Blank page, here a fresh App.jsx (" + lastCard + ')');
await p.click('[role="dialog"] ul li button:has-text("Blank page")');
await p.waitForTimeout(2500);
const kindNow = await p.$eval('[role="group"][aria-label="Kind of page"] button[aria-pressed="true"]', (b) => b.textContent);
const code = () => p.$eval('.cm-editor:visible .cm-content', (c) => c.textContent);
const selected = await p.evaluate(() => getSelection().toString());
check(
  (await label()) === 'Your page' && /App\.jsx/.test((await tabs())[0]) && kindNow === 'React' && (await starterHeading()) === 'Write something here' && /className="text-3xl font-bold/.test(await code()) && selected === 'Write something here',
  'it opens the starter as React, its words selected to type over (' + (await label()) + ', ' + (await tabs())[0] + ', selected: ' + JSON.stringify(selected) + ')',
);
// a page that isn't an example is converted: React → HTML is what React drew
const headingClass = () => canvasFrame().evaluate(() => document.querySelector('h1')?.className ?? '');
await p.click('[role="group"][aria-label="Kind of page"] button:has-text("HTML")');
await answer();
await p.waitForTimeout(1500);
check(
  (await label()) === 'Your page' && /index\.html/.test((await tabs())[0]) && (await starterHeading()) === 'Write something here' && /text-3xl/.test(await headingClass()) && /class="/.test(await code()) && !/className/.test(await code()),
  'HTML on it: index.html made from what React drew, the same classes as class="…" (' + (await tabs())[0] + ')',
);
// HTML → React: markup as JSX (style, for, value); the script's listener on #b becomes its
// onClick, the inline onclick on #c too, its `let n` moves to the top of the file, and what's
// left (document.title) runs in a useEffect
await p.fill(
  '.cm-editor:visible .cm-content',
  '<label for="n" class="text-sm">Name</label> <input id="n" value="Kbach" class="rounded border px-2" />\n<p style="margin-top: 8px; font-weight: 700">Styled</p>\n<button id="b" class="rounded-lg bg-sky-6 px-4 py-2 text-white">Count 0</button>\n<button id="c" class="rounded-lg border px-4 py-2" onclick="this.textContent = \'Clicked\'">Click me</button>',
);
await openFile(p, 'script');
await p.fill('.cm-editor:visible .cm-content', "let n = 0;\nconst button = document.getElementById('b');\nbutton.addEventListener('click', (e) => {\n  e.target.textContent = 'Count ' + ++n;\n});\ndocument.title = 'Converted';");
await p.waitForTimeout(1200);
await p.click('[role="group"][aria-label="Kind of page"] button:has-text("React")');
await answer();
await p.waitForTimeout(3500);
const app = await code();
await canvasFrame().click('#b');
await canvasFrame().click('#c');
await p.waitForTimeout(300);
const made = await canvasFrame().evaluate(() => ({
  inline: document.getElementById('c')?.textContent,
  title: document.title,
  count: document.getElementById('b')?.textContent,
  input: document.getElementById('n')?.value,
  label: document.querySelector('label')?.htmlFor,
  style: getComputedStyle(document.querySelector('p')).marginTop + ' ' + getComputedStyle(document.querySelector('p')).fontWeight,
  bg: getComputedStyle(document.getElementById('b')).backgroundColor,
  root: !!document.getElementById('root')?.children.length,
}));
check(
  /App\.jsx/.test((await tabs())[0]) && /className=/.test(app) && /htmlFor="n"/.test(app) && /defaultValue="Kbach"/.test(app) && /marginTop: "8px"|marginTop: '8px'/.test(app) &&
    made.root && made.count === 'Count 1' && made.input === 'Kbach' && made.label === 'n' && made.style === '8px 700' && made.bg === 'rgb(14, 165, 233)',
  'React on an HTML page: App.jsx with className, htmlFor, defaultValue and a style object, and it works ' + JSON.stringify(made),
);
check(
  /onClick=\{/.test(app) && !/addEventListener/.test(app) && /let n = 0/.test(app) && /useEffect/.test(app) && made.title === 'Converted' && made.inline === 'Clicked' && /event\.currentTarget/.test(app),
  "the script's listener and the inline onclick become onClick props, its variable moves up, the rest runs in a useEffect (" + app.slice(0, 160) + '…)',
);
await p.click('[role="group"][aria-label="Kind of page"] button:has-text("HTML")');
await answer();
await p.waitForTimeout(1500);
const back = await canvasFrame().evaluate(() => ({ count: document.getElementById('b')?.textContent, bg: getComputedStyle(document.getElementById('b')).backgroundColor }));
check(/index\.html/.test((await tabs())[0]) && back.count === 'Count 1' && back.bg === 'rgb(14, 165, 233)', 'and HTML again: the page as React left it, same classes ' + JSON.stringify(back));
// the logic stayed in App.jsx, and script.js says so (comments only: the HTML still morphs live)
await openFile(p, 'script');
await p.waitForTimeout(300);
check(/This page was made from a React app/.test(await code()) && /App\.jsx/.test(await code()), 'script.js says the logic stayed in App.jsx');
await p.click('[role="tablist"][aria-label="Files"] [role="tab"] >> nth=0');
await menu(p, 'blank');
await answer();
await p.waitForTimeout(800);
check((await label()) === 'Your page' && (await starterHeading()) === 'Write something here', 'the menu’s Start with a blank page opens the starter');
// back to React (a blank React page), for the share link below
await p.click('[role="group"][aria-label="Kind of page"] button:has-text("React")');
await answer();
await p.waitForTimeout(2500);
await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
// (Share goes to the new link: the page loads again from it)
await Promise.all([p.waitForEvent('load'), p.click('button:text-is("Share")')]);
await p.waitForTimeout(400);
const link = await p.evaluate(() => navigator.clipboard.readText());
check(link.includes('&mode=react'), 'a share link of a React page carries mode=react');
await p.goto('about:blank');
await p.goto(link, { waitUntil: 'networkidle' });
await p.waitForTimeout(3500);
check((await p.$eval('[role="group"][aria-label="Kind of page"] button[aria-pressed="true"]', (b) => b.textContent)) === 'React' && (await canvasFrame().evaluate(() => document.getElementById('root')?.children.length ?? 0)) > 0, 'the link opens as a React page, running');
await p.goto('http://localhost:5176/playground', { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content >> visible=true');
await p.waitForTimeout(800);

// 2. editing marks it; the menu starts it again
await p.click('.cm-content');
await p.keyboard.press('Control+End');
await p.keyboard.type(String.fromCharCode(10) + 'my-own-line');
await p.waitForTimeout(300);
check(!!(await edited()), 'an edit marks the design as edited');
await menu(p, 'reset');
await p.waitForTimeout(500);
check(!(await edited()) && (await firstLine()).startsWith('<'), 'Start again in the menu brings back the design, without the mark');

// 6. long lines wrap at first, with no sideways scroll; kept on one line, the longest stops short of the edge
const sideways = await p.$eval('.cm-scroller', (s) => s.scrollWidth - s.clientWidth);
check(!!(await p.$('.cm-lineWrapping')) && sideways <= 1, 'long lines wrap: no sideways scroll (overflow ' + sideways + 'px)');
await p.screenshot({ path: 'shots/wrap.png', clip: { x: 300, y: 260, width: 1140, height: 380 } });
await menu(p, 'wrap');
await p.waitForTimeout(300);
const gap = await p.evaluate(() => {
  const s = document.querySelector('.cm-scroller');
  s.scrollLeft = 99999;
  const right = s.getBoundingClientRect().right;
  let max = 0;
  for (const line of document.querySelectorAll('.cm-line')) {
    const r = document.createRange();
    r.selectNodeContents(line);
    max = Math.max(max, r.getBoundingClientRect().right);
  }
  return Math.round(right - max);
});
check(gap >= 24, 'scrolled to the end, the longest line stops ' + gap + 'px short of the edge');
await p.screenshot({ path: 'shots/gap.png', clip: { x: 300, y: 260, width: 1140, height: 380 } });

// 7. remembered after a reload
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content >> visible=true');
await p.waitForTimeout(500);
check(!(await p.$('.cm-lineWrapping')), 'one line per line is remembered after a reload');
await menu(p, 'wrap');
await p.waitForTimeout(300);
check(!!(await p.$('.cm-lineWrapping')), 'and the menu wraps them again');

check(errors.length === 0, 'no page errors ' + errors.join(' | '));
await b.close();
finish();
