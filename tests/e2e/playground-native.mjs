// The playground's React Native kind: App.jsx drawn as a phone draws it (react-native-web with the
// package's phone build, nativeModule.ts), its tabs (the app, kbach.config.js, the Expo setup
// files, read-only), its examples (components in files of their own),
// switching to and from it, Share, and the Expo app a download gives.
import { readFileSync } from 'fs';
import { strFromU8, unzipSync } from 'fflate';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { openExample } from './example-link.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1500, height: 950 }, permissions: ['clipboard-read', 'clipboard-write'] });
const p = await ctx.newPage();
const errors = pageErrors(p);
const canvas = p.frameLocator('iframe[title="Playground canvas"]');
const kind = (name) => p.locator('[role="group"][aria-label="Kind of page"] button[aria-label="' + name + '"]');
/** The files' tabs, by their full names (the span a wide tab bar shows). */
const tabNames = () => p.locator('[role="tablist"][aria-label="Files"] [role="tab"]').evaluateAll((els) => els.map((e) => e.querySelector('span[class*="sr-only"]')?.textContent));
const openTab = (name) => p.click(`[role="tablist"][aria-label="Files"] [role="tab"]:has-text("${name}")`);
const editorText = () => p.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
/** The style the phone gave the element whose own text is `text`. */
const styleOf = (text, props) =>
  canvas.locator('body').evaluate(
    (_, [t, ps]) => {
      const el = [...document.querySelectorAll('#root *')].find((e) => e.childElementCount === 0 && e.textContent === t);
      if (!el) return null;
      const cs = getComputedStyle(el);
      return Object.fromEntries(ps.map((x) => [x, cs[x]]));
    },
    [text, props],
  );
/** The app's screen: its first View with a background (the example's root View). */
const screenBg = () => canvas.locator('#root').evaluate((r) => [...r.querySelectorAll('div')].map((d) => getComputedStyle(d).backgroundColor).find((c) => c !== 'rgba(0, 0, 0, 0)'));

// --- a React Native example ---
await p.goto(BASE + '/playground#example=stride', { waitUntil: 'networkidle' });
await canvas.getByText('Morning, Ana').waitFor({ timeout: 40000 });
check((await kind('React Native').getAttribute('aria-pressed')) === 'true', 'a link to a React Native example opens it, and the header says so');
check((await p.locator('button[aria-label="Phone"]').getAttribute('aria-pressed')) === 'true', 'on a phone’s screen');
const names = await tabNames();
check(
  JSON.stringify(names) === JSON.stringify(['App.jsx', 'kbach.config.js', 'native-styles.js']),
  'its tabs: App.jsx and kbach.config.js, then native-styles.js apart (no index.html or kbach.css; the setup files open from the Explorer) ' + JSON.stringify(names),
);
const tree = await p.locator('nav[aria-label="Explorer"] button[data-path]').evaluateAll((els) => els.map((e) => e.dataset.path));
check(['App.jsx', 'app.json', 'index.js', 'kbach.config.js', 'babel.config.js', 'package.json', '.gitignore', 'README.md', 'components/', 'lib/'].every((x) => tree.includes(x)) && !tree.includes('index.html') && !tree.includes('native-styles.js'), 'the Explorer has an Expo app’s files, and the example’s folders ' + JSON.stringify(tree));
// app.json lets the app follow the phone's light or dark mode (Expo's default is light only)
await p.locator('nav[aria-label="Explorer"] button[data-path="app.json"]').click();
await p.waitForTimeout(400);
const appJson = await p.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
check(/"userInterfaceStyle": "automatic"/.test(appJson) && /"slug": "[a-z-]+"/.test(appJson), 'app.json: the app’s name, and "userInterfaceStyle": "automatic" ' + JSON.stringify(appJson.slice(0, 160)));
await p.locator('nav[aria-label="Explorer"] button[data-path="App.jsx"]').click();
await p.waitForTimeout(300);
const title = await styleOf('Morning, Ana', ['fontSize', 'fontFamily']);
check(title?.fontSize === '30px' && title?.fontFamily.includes('Outfit_800ExtraBold'), 'className becomes the phone’s style: text-3xl, and font-sans-heavy the font file’s name ' + JSON.stringify(title));
const classes = await canvas.locator('body').evaluate(() => ({ classes: document.querySelectorAll('#root [class*="text-"], #root [class*="bg-"]').length, kbachCss: !!document.querySelector('style#kb-first') }));
check(classes.classes === 0 && !classes.kbachCss, 'there are no Kbach classes or Kbach CSS in the preview: style objects only, as on a phone ' + JSON.stringify(classes));
const light = await screenBg();
await p.click('button[aria-label="Preview in dark mode"]');
await p.waitForTimeout(600);
const dark = await screenBg();
check(light === 'rgb(242, 242, 238)' && dark === 'rgb(11, 12, 13)', 'the moon button switches the app to dark: bg-screen, a { light, dark } color in kbach.config.js, follows (' + light + ' → ' + dark + ')');
await p.click('button[aria-label="Preview in light mode"]');
await p.waitForTimeout(600);
check((await screenBg()) === light, 'and back to light');
const apart = await p.locator('[role="tablist"][aria-label="Files"] [role="tab"]').evaluateAll((els) => els.map((e) => parseFloat(getComputedStyle(e.parentElement).marginLeft)));
check(apart.filter((m) => m > 0).length === 1 && apart[apart.length - 1] > 0, 'Kbach’s output (native-styles.js) is set apart from the project’s files ' + JSON.stringify(apart));
check(await p.locator('button[aria-label="Inspect"]').isDisabled(), 'Inspect is off: the elements have style objects, not classes');

// --- the setup files: each opens from the Explorer, in a tab of its own ---
const fromExplorer = async (path) => {
  await p.click(`nav[aria-label="Explorer"] button[data-path="${path}"]`);
  await p.waitForTimeout(200);
};
await fromExplorer('babel.config.js');
check((await tabNames()).includes('babel.config.js'), 'a setup file opened from the Explorer gets a tab');
const babel = await editorText();
check(babel.includes("presets: ['babel-preset-expo']") && babel.includes("plugins: ['@kbach/react-native/babel-plugin']"), 'babel.config.js has Expo’s preset and Kbach’s plugin');
await p.keyboard.type('x');
check((await editorText()) === babel, 'a setup file is read-only');
await fromExplorer('package.json');
const pkg = JSON.parse(await editorText());
check(pkg.main === 'index.js' && pkg.scripts?.start === 'expo start' && /^\^\d/.test(pkg.dependencies?.['@kbach/react-native'] ?? '') && pkg.dependencies?.expo && pkg.dependencies?.['react-native'], 'package.json: an Expo app with @kbach/react-native ' + JSON.stringify(pkg.dependencies));
await fromExplorer('index.js');
check((await editorText()).includes('registerRootComponent(App)'), 'index.js starts the app from App');

// --- what a phone ignores, the preview ignores ---
await openTab('App.jsx');
await p.fill(
  '.cm-editor:visible .cm-content',
  "import { Text, View } from 'react-native';\n\nexport default function App() {\n  return (\n    <View className=\"flex-1 p-6\">\n      <Text className=\"text-xl text-red-6 hover:text-blue-6 bg-linear-to-r from-red-5 to-blue-5 text-stroke-2\">Phone only</Text>\n      <View className=\"grid mt-4 h-10 bg-emerald-6 blur-md\"><Text>Box</Text></View>\n    </View>\n  );\n}\n",
);
await canvas.getByText('Phone only').waitFor({ timeout: 20000 });
await p.waitForTimeout(500);
const phoneOnly = await styleOf('Phone only', ['fontSize', 'color', 'backgroundImage', 'webkitTextStrokeWidth']);
check(phoneOnly?.fontSize === '20px' && phoneOnly?.color === 'rgb(239, 68, 68)' && phoneOnly?.backgroundImage === 'none' && phoneOnly?.webkitTextStrokeWidth === '0px', 'web-only classes do nothing, as on a phone (a gradient, text-stroke); the rest works ' + JSON.stringify(phoneOnly));
const box = await canvas.getByText('Box').evaluate((e) => {
  const cs = getComputedStyle(e.parentElement);
  return { display: cs.display, filter: cs.filter, bg: cs.backgroundColor };
});
check(box.display === 'flex' && box.filter === 'none' && box.bg === 'rgb(16, 185, 129)', 'grid and blur do nothing either; bg-emerald-6 does ' + JSON.stringify(box));

// --- Share: the link keeps the kind ---
await p.click('button[aria-label="Share"]');
await p.waitForURL(/mode=native/, { timeout: 10000 });
await canvas.getByText('Phone only').waitFor({ timeout: 40000 });
check((await kind('React Native').getAttribute('aria-pressed')) === 'true', 'Share’s link has mode=native, and opens the app again');

// --- download: an Expo app ---
await p.click('button[aria-label="More"]');
const dl = p.waitForEvent('download');
await p.click('[role="menuitem"]:has-text("Download")');
const file = await dl;
const zip = Object.fromEntries(Object.entries(unzipSync(readFileSync(await file.path()))).map(([k, v]) => [k, strFromU8(v)]));
const inZip = (name) => zip['kbach-playground/' + name] ?? '';
check(['App.jsx', 'app.json', 'index.js', 'babel.config.js', 'package.json', 'kbach.config.js', '.gitignore', 'README.md'].every((n) => ('kbach-playground/' + n) in zip) && !Object.keys(zip).some((n) => n.endsWith('native-styles.js')), 'Download gives an Expo app, the Explorer’s files: ' + Object.keys(zip).join(', '));
check(inZip('App.jsx').includes('Phone only') && inZip('babel.config.js').trim() === babel.trim() && inZip('README.md').includes('npx expo start'), 'with the app, the setup files as the tabs show them, and how to start it');

// --- switching kinds ---
// a page that isn't an example (the landing test page): React Native opens a new app
await openExample(p, BASE, 'landing');
await kind('React Native').click();
const ask = p.locator('[role="alertdialog"] button').last();
if (await ask.waitFor({ state: 'visible', timeout: 1500 }).then(() => true, () => false)) await ask.click();
await canvas.getByText('Hello from Kbach').waitFor({ timeout: 40000 });
check((await kind('React Native').getAttribute('aria-pressed')) === 'true', 'a page that isn’t an example: React Native opens a new app');
await kind('React').click();
await p.waitForTimeout(2000);
const reactNames = await tabNames();
check(
  JSON.stringify(reactNames) === JSON.stringify(['src/App.jsx', 'index.html', 'kbach.config.js', 'src/kbach.css', 'native-styles.js']),
  'React’s tabs are the files written in, by their paths in a Vite project (src/App.jsx …), Kbach’s outputs last ' + JSON.stringify(reactNames),
);
await p.goto(BASE + '/playground?k=2#example=aurora', { waitUntil: 'networkidle' });
await kind('React Native').click();
await canvas.getByText('Notes that').first().waitFor({ timeout: 40000 });
check((await p.locator('button[aria-haspopup="dialog"]').textContent()).includes('Aurora'), 'on an example, React Native opens the same design made for a phone');
// its Expo packages (the preview has stand-ins): a font file by its name, a gradient, a blur
const expoWorks = () => canvas.locator('body').evaluate(() => {
  // (its bar blurs what scrolls under it, once something does)
  for (const e of document.querySelectorAll('#root div')) if (e.scrollHeight > e.clientHeight + 500 && getComputedStyle(e).overflowY === 'auto') e.scrollTop = 300;
  const all = [...document.querySelectorAll('#root *')].map((e) => getComputedStyle(e));
  return { fonts: [...document.fonts].filter((f) => f.status === 'loaded').length, gradient: all.some((c) => c.backgroundImage.startsWith('linear-gradient')), blur: all.some((c) => c.backdropFilter?.includes('blur')), mask: all.some((c) => (c.maskImage || c.webkitMaskImage || '').includes('gradient')) };
});
let expo;
for (let i = 0; i < 40 && !expo?.blur; i++) {
  await p.waitForTimeout(250);
  expo = await expoWorks().catch(() => null); // (the page before it may still be there)
}
check(expo.fonts > 1 && expo.gradient && expo.blur && expo.mask, 'its Expo packages work: fonts, gradients, blur and masks ' + JSON.stringify(expo));

// --- the gallery ---
await p.click('button[title^="Examples"]');
await p.click('[role="group"][aria-label="Examples for"] button[aria-label="React Native"]');
const cards = await p.locator('[role="dialog"][aria-label="Examples"] ul li').count();
const pics = await p.locator('[role="dialog"][aria-label="Examples"] ul img').evaluateAll((imgs) => imgs.filter((i) => i.offsetParent).map((i) => i.getAttribute('src')));
check(cards === 10 && ['aurora', 'flow', 'ledger', 'stride', 'mint', 'basil'].every((id) => pics.some((s) => s.startsWith('/playground/' + id))), 'the gallery’s React Native list: the blank card and the 9 React Native examples, with their pictures (' + cards + ' cards, ' + pics.join(', ') + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
