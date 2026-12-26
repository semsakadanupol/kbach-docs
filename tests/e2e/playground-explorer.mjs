// The playground's Explorer, as VS Code's: the project as a tree, New File and New Folder (a name
// may hold folders), Rename (F2), Delete with Undo, closable tabs. And the reader's files work as in
// a real project: App.jsx imports a component, JSON and CSS from them; TypeScript reads their
// types; index.html links a stylesheet and the script imports a helper; Share, a download and a
// reload keep them (userFiles.ts, userModules.ts).
import { readFileSync } from 'fs';
import { strFromU8, unzipSync } from 'fflate';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1500, height: 950 }, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
const errors = pageErrors(p);
const canvas = p.frameLocator('iframe[title="Playground canvas"]');
const explorer = 'nav[aria-label="Explorer"]';
const row = (path) => p.locator(`${explorer} button[data-path="${path}"]`);
const treePaths = () => p.locator(`${explorer} button[data-path]`).evaluateAll((els) => els.map((e) => e.dataset.path));
const tabNames = () => p.locator('[role="tablist"][aria-label="Files"] [role="tab"]').evaluateAll((els) => els.map((e) => e.querySelector('span[class*="sr-only"]')?.textContent));
const activeTab = () => p.locator('[role="tablist"][aria-label="Files"] [role="tab"][aria-selected="true"] span[class*="sr-only"]').textContent();
const editorText = () => p.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
const setEditor = (text) => p.fill('.cm-editor:visible .cm-content', text);
/** A new file (or folder, ending in /) made with the Explorer's buttons. */
async function make(name) {
  const folder = name.endsWith('/');
  await p.click(`button[aria-label="${folder ? 'New Folder' : 'New File'}"]`);
  await p.fill(`input[aria-label="${folder ? 'New folder name' : 'New file name'}"]`, folder ? name.slice(0, -1) : name);
  await p.keyboard.press('Enter');
  await p.waitForTimeout(300);
}
const waitFor = async (fn, ms = 8000) => {
  for (let t = 0; t < ms; t += 200) {
    const v = await fn().catch(() => null);
    if (v) return v;
    await p.waitForTimeout(200);
  }
  return fn().catch(() => null);
};

// --- the Explorer shows a React project's files as a tree ---
await p.goto(BASE + '/playground?e=1#example=ledger', { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-editor:visible .cm-content');
await p.waitForSelector(explorer);
const first = await treePaths();
check(
  ['src/', 'src/App.jsx', 'src/main.jsx', 'src/kbach.css', '.gitignore', 'index.html', 'kbach.config.js', 'package.json', 'README.md', 'vite.config.js'].every((x) => first.includes(x)) && first.indexOf('src/') < first.indexOf('index.html'),
  'the Explorer shows the project as a tree, folders first, a Vite project’s files: ' + first.join(', '),
);
const root = await p.locator('nav[aria-label="Explorer"] button[aria-expanded]').first().textContent();
const outputs = (await p.$$eval('nav[aria-label="Explorer"] ul[aria-label="Kbach output"] button', (els) => els.map((e) => e.lastElementChild.textContent.trim())));
check(root?.trim().toLowerCase() === 'ledger' && !first.includes('native-styles.js') && JSON.stringify(outputs) === '["native-styles.js"]', 'the tree is in the project’s folder (ledger, the example’s id); native-styles.js is apart, in Kbach output (' + root + ', ' + JSON.stringify(outputs) + ')');

// --- New File, with its folder in the name; it opens in a tab, empty ---
await make('src/components/Badge.jsx');
check((await activeTab()) === 'src/components/Badge.jsx' && (await editorText()) === '', 'New File makes src/components/Badge.jsx (and its folder), open in a tab, empty');
const inBar = await p.$eval('[role="tablist"][aria-label="Files"]', (list) => {
  const tab = list.querySelector('[aria-selected="true"]').getBoundingClientRect();
  const box = list.getBoundingClientRect();
  return tab.left >= box.left - 1 && tab.right <= box.right + 1;
});
check(inBar, 'its tab is scrolled into sight in the tab bar');
check((await treePaths()).includes('src/components/'), 'its folder is in the tree');
await setEditor('import "./badge.css";\n\nexport default function Badge({ text }) {\n  return <span className="from-css rounded-full bg-emerald-6 px-2 text-white">{text}</span>;\n}\n');
await make('badge.css'); // (in the selected file's folder: src/components/)
await setEditor('.from-css { outline: 3px solid rgb(1, 2, 3); }\n');
await p.click(`${explorer} button[data-path="src/"]`); // (src/ selected; the click folds it)
await p.click(`${explorer} button[data-path="src/"]`);
await make('data.json');
await setEditor('{ "label": "From JSON" }\n');
// a name that's taken, or can't be one, says why (a new file goes in the selected file's folder: src/)
await p.click('button[aria-label="New File"]');
await p.fill('input[aria-label="New file name"]', 'data.json');
await p.keyboard.press('Enter');
const taken = await p.locator(`[role="alert"]`).first().textContent().catch(() => '');
check(/already there/.test(taken), 'a name that’s taken in the selected folder (src/data.json) says so: ' + taken);
await p.fill('input[aria-label="New file name"]', 'a:b.js');
await p.keyboard.press('Enter');
const bad = await p.locator(`[role="alert"]`).first().textContent().catch(() => '');
check(/can’t have/.test(bad), 'a name that can’t be one says why: ' + bad);
await p.keyboard.press('Escape');

// --- App.jsx imports them: the preview runs them ---
await row('src/App.jsx').click();
await setEditor('import Badge from "./components/Badge";\nimport data from "./data.json";\n\nexport default function App() {\n  return (\n    <main className="p-6">\n      <Badge text={data.label} />\n    </main>\n  );\n}\n');
await canvas.getByText('From JSON').waitFor({ timeout: 30000 });
const badge = await canvas.getByText('From JSON').evaluate((e) => {
  const cs = getComputedStyle(e);
  return { bg: cs.backgroundColor, outline: cs.outlineColor + ' ' + cs.outlineWidth };
});
check(badge.bg === 'rgb(16, 185, 129)', 'App.jsx imports the component and the JSON, and Kbach styles the classes in Badge.jsx ' + JSON.stringify(badge));
check(badge.outline === 'rgb(1, 2, 3) 3px', 'the CSS file Badge.jsx imports is in the page ' + JSON.stringify(badge));

// --- an import of a file that isn't there: the console and the tab say so ---
await setEditor('import Nope from "./Nope";\n\nexport default function App() {\n  return <p>x</p>;\n}\n');
const missing = await waitFor(() => p.locator('[role="tablist"][aria-label="Files"] [role="tab"]:has-text("App.jsx") [aria-label="(has an error)"]').count());
check(missing === 1, 'an import of a file that isn’t there marks App.jsx’s tab');
await p.click('[role="group"][aria-label="View"] button:has-text("Console")');
const logs = await waitFor(() => p.locator('text=can’t find "./Nope"').count());
check(logs > 0, 'and the console says which import');
await p.click('[role="group"][aria-label="View"] button:has-text("Preview")');

// --- TypeScript reads the files' types across imports ---
await row('src/App.jsx').click();
await make('util.ts');
await setEditor('export const twice = (n: number) => n * 2;\n');
await make('use.ts');
await setEditor('import { twice } from "./util";\n\nexport const four: string = twice(2);\n');
const marked = await waitFor(() => p.$$eval('.cm-editor:visible .cm-lintRange-error', (els) => els.map((e) => e.textContent)).then((m) => (m.length ? m : null)));
check(JSON.stringify(marked) === '["four"]', 'TypeScript knows util.ts’s types in use.ts: the wrong type is underlined (and the import resolves) ' + JSON.stringify(marked));

// --- Rename (F2) and Delete with Undo ---
await row('src/use.ts').click();
await p.keyboard.press('F2');
await p.fill('input[aria-label="Rename use.ts"]', 'used.ts');
await p.keyboard.press('Enter');
await p.waitForTimeout(300);
const afterRename = await treePaths();
check(afterRename.includes('src/used.ts') && !afterRename.includes('src/use.ts') && (await tabNames()).includes('src/used.ts'), 'F2 renames a file, in the tree and its tab');
await row('src/used.ts').click({ button: 'right' });
check((await p.locator('[role="menuitem"]:has-text("Rename")').isEnabled()) && (await p.locator('[role="menuitem"]:has-text("Delete")').isEnabled()), 'the right-click menu has Rename and Delete for the reader’s file');
await p.keyboard.press('Escape');
await row('src/App.jsx').click({ button: 'right' });
check(!(await p.locator('[role="menuitem"]:has-text("Delete")').isEnabled()), 'and not for App.jsx: the playground runs it');
await p.keyboard.press('Escape');
await row('src/used.ts').click();
await p.keyboard.press('Delete');
await p.waitForTimeout(300);
check(!(await treePaths()).includes('src/used.ts') && !(await tabNames()).includes('src/used.ts'), 'Delete takes the file away, and its tab');
await p.click('button:has-text("Undo")');
await p.waitForTimeout(300);
check((await treePaths()).includes('src/used.ts'), 'Undo brings it back');

// --- tabs close, as VS Code's open editors ---
await p.click('button[aria-label="Close kbach.config.js"]');
check(!(await tabNames()).includes('kbach.config.js'), 'a tab’s × closes it');
await row('kbach.config.js').click();
check((await activeTab()) === 'kbach.config.js', 'the Explorer opens it again');

// --- the Explorer hides and comes back (kept) ---
await p.click('button[aria-label="Explorer"]');
check((await p.locator(explorer).count()) === 0, 'the Explorer button hides it');
await p.keyboard.press('Control+Shift+E');
check((await p.locator(explorer).count()) === 1, 'Ctrl+Shift+E shows it');

// --- Share keeps the files ---
await row('src/App.jsx').click();
await setEditor('import Badge from "./components/Badge";\nimport data from "./data.json";\n\nexport default function App() {\n  return <Badge text={data.label} />;\n}\n');
await canvas.getByText('From JSON').waitFor({ timeout: 30000 });
await p.click('button[aria-label="Share"]');
await p.waitForURL(/files=/, { timeout: 10000 });
await canvas.getByText('From JSON').waitFor({ timeout: 30000 });
check((await treePaths()).includes('src/components/Badge.jsx'), 'Share’s link has the files: it opens with them, and runs');

// --- a download has them at their paths ---
await p.click('button[aria-label="More"]');
const dl = p.waitForEvent('download');
await p.click('[role="menuitem"]:has-text("Download")');
const zip = Object.fromEntries(Object.entries(unzipSync(readFileSync(await (await dl).path()))).map(([k, v]) => [k, strFromU8(v)]));
const inZip = (name) => zip['kbach-playground/' + name] ?? null;
check(inZip('src/components/Badge.jsx')?.includes('from-css') && inZip('src/data.json')?.includes('From JSON') && inZip('src/util.ts') !== null, 'Download has the files at their paths: ' + Object.keys(zip).join(', '));

// --- a reload keeps them (Restore my last code) ---
await p.goto(BASE + '/playground?e=2', { waitUntil: 'networkidle' });
const restore = p.locator('button:has-text("Restore my last code")');
await restore.waitFor({ timeout: 10000 });
await restore.click();
await canvas.getByText('From JSON').waitFor({ timeout: 30000 });
check((await treePaths()).includes('src/data.json'), 'Restore my last code brings the files back too');

// --- an HTML page: index.html links a stylesheet, the script imports a helper ---
await p.goto(BASE + '/playground?e=3#example=aurora', { waitUntil: 'networkidle' });
await p.waitForSelector(explorer);
await make('styles/site.css');
await setEditor('#helped { outline: 4px solid rgb(4, 5, 6); }\n');
await row('script.js').click();
await make('helpers.js');
await setEditor('export const label = "From helpers.js";\n');
await row('script.js').click();
await setEditor('import { label } from "./helpers.js";\n\ndocument.body.insertAdjacentHTML("beforeend", "<p id=\'helped\'>" + label + "</p>");\n');
await row('index.html').click();
// (typed in at </head>: the editor only draws the lines on screen, so its text can't be read back whole)
await p.click('.cm-editor:visible .cm-line:has-text("</head>")');
await p.keyboard.press('Home');
await p.keyboard.insertText('<link rel="stylesheet" href="styles/site.css">\n  ');
await canvas.locator('#helped').waitFor({ timeout: 30000 });
const plain = await canvas.locator('#helped').evaluate((e) => getComputedStyle(e).outlineColor);
check((await canvas.locator('#helped').textContent()) === 'From helpers.js', 'an HTML page’s script imports the reader’s helper');
check(plain === 'rgb(4, 5, 6)', 'and index.html’s <link> to the reader’s stylesheet works (' + plain + ')');

// --- React Native: a component in its own file, styled as a phone styles it ---
await p.goto(BASE + '/playground?e=5#example=stride', { waitUntil: 'networkidle' });
await p.waitForSelector(explorer);
await make('Hello.jsx');
await setEditor('import { Text } from "react-native";\n\nexport default function Hello() {\n  return <Text className="text-xl text-red-6">From Hello</Text>;\n}\n');
await row('App.jsx').click();
await setEditor('import { View } from "react-native";\nimport Hello from "./Hello";\n\nexport default function App() {\n  return (\n    <View className="p-6">\n      <Hello />\n    </View>\n  );\n}\n');
await canvas.getByText('From Hello').waitFor({ timeout: 40000 });
const hello = await canvas.getByText('From Hello').evaluate((e) => ({ color: getComputedStyle(e).color, size: getComputedStyle(e).fontSize }));
check(hello.color === 'rgb(239, 68, 68)' && hello.size === '20px', 'React Native: App.jsx imports a component from its own file, and className works in it ' + JSON.stringify(hello));

// --- a phone: the Explorer covers the code until a file is picked ---
const phone = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const q = await phone.newPage();
pageErrors(q, errors);
await q.goto(BASE + '/playground?e=4#example=ledger', { waitUntil: 'networkidle' });
await q.getByText('Loading the playground…').waitFor({ state: 'detached' });
await q.click('nav[aria-label="Playground view"] button:has-text("Code")');
await q.waitForSelector('.cm-editor:visible .cm-content');
check((await q.locator(explorer).count()) === 0, 'on a phone the Explorer starts hidden');
await q.click('button[aria-label="Explorer"]');
await q.locator(`${explorer} button[data-path="kbach.config.js"]`).click();
await q.waitForTimeout(300);
check((await q.locator(explorer).count()) === 0 && (await q.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'))).includes('module.exports'), 'it opens over the code, and closes when a file is picked');

// --- a tablet: the code pane is too narrow for the Explorer beside it, so it opens over the code ---
const tablet = await b.newPage({ viewport: { width: 820, height: 1180 } });
pageErrors(tablet, errors);
await tablet.goto(BASE + '/playground?e=6#example=ledger', { waitUntil: 'networkidle' });
await tablet.waitForSelector('.cm-editor:visible .cm-content');
const editorWidth = () => tablet.$eval('.cm-editor:visible', (e) => Math.round(e.getBoundingClientRect().width));
const full = await editorWidth();
check((await tablet.locator(explorer).count()) === 0, 'on a tablet the Explorer starts hidden: the code pane has no room for it beside the code');
await tablet.click('button[aria-label="Explorer"]');
check((await tablet.locator(explorer).count()) === 1 && (await editorWidth()) === full, 'opened, it covers the code: the editor keeps its width (' + full + 'px)');
await tablet.locator(`${explorer} button[data-path="vite.config.js"]`).click();
await tablet.waitForTimeout(300);
const tabsNow = await tablet.locator('[role="tablist"][aria-label="Files"] [role="tab"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-selected') === 'true' && e.title));
check((await tablet.locator(explorer).count()) === 0 && tabsNow.some((t) => t && t.startsWith('vite.config')), 'picking a file closes it, and a setup file gets a tab of its own');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
