// The playground's React Native kind: App.jsx drawn as a phone draws it (react-native-web with the
// package's phone build, nativeModule.ts), its tabs (the app, kbach.config.js, the Expo setup
// files, read-only), its examples (components in files of their own),
// switching to and from it, Share, and the Expo app a download gives.
import { readFileSync } from 'fs';
import { strFromU8, unzipSync } from 'fflate';
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { openExample } from './example-link.js';
import { menu, withAllFiles } from './studio.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1500, height: 950 }, permissions: ['clipboard-read', 'clipboard-write'] });
await withAllFiles(ctx);
const p = await ctx.newPage();
const errors = pageErrors(p);
const canvas = p.frameLocator('iframe[title="Playground canvas"]');
const kind = (name) => p.locator('[role="group"][aria-label="Kind of page"] button:text-is("' + name + '")');
/** The files' tabs, by their paths. */
const tabNames = () => p.locator('[role="tablist"][aria-label="Files"] [role="tab"]').evaluateAll((els) => els.map((e) => e.dataset.path));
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
await p.goto(BASE + '/playground#example=ledger&mode=native', { waitUntil: 'networkidle' });
await canvas.getByText('Good morning, Sam').waitFor({ timeout: 40000 });
check((await kind('React Native').getAttribute('aria-pressed')) === 'true', 'a link to a React Native example opens it, and the header says so');
check((await p.locator('[aria-label="Size"] button:text-is("Phone")').getAttribute('aria-pressed')) === 'true', 'on a phone’s screen');
const names = await tabNames();
check(
  JSON.stringify(names) === JSON.stringify(['App.jsx']),
  'it opens on App.jsx alone (everything else is under All files) ' + JSON.stringify(names),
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
const title = await styleOf('Good morning, Sam', ['fontSize', 'fontFamily']);
check(title?.fontSize === '20px' && title?.fontFamily.includes('Geist_600SemiBold'), 'className becomes the phone’s style: text-xl, and font-sans-semibold the font file’s name ' + JSON.stringify(title));
const classes = await canvas.locator('body').evaluate(() => ({ classes: document.querySelectorAll('#root [class*="text-"], #root [class*="bg-"]').length, kbachCss: !!document.querySelector('style#kb-first') }));
check(classes.classes === 0 && !classes.kbachCss, 'there are no Kbach classes or Kbach CSS in the preview: style objects only, as on a phone ' + JSON.stringify(classes));
const light = await screenBg();
await menu(p, 'dark');
await p.waitForTimeout(600);
const dark = await screenBg();
check(light === 'rgb(246, 246, 243)' && dark === 'rgb(13, 14, 16)', 'the menu switches the app to dark: bg-canvas, a { light, dark } color in kbach.config.js, follows (' + light + ' → ' + dark + ')');
await menu(p, 'dark');
await p.waitForTimeout(600);
check((await screenBg()) === light, 'and back to light');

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
await p.click('button:text-is("Share")');
await p.waitForURL(/mode=native/, { timeout: 10000 });
await canvas.getByText('Phone only').waitFor({ timeout: 40000 });
check((await kind('React Native').getAttribute('aria-pressed')) === 'true', 'Share’s link has mode=native, and opens the app again');

// --- download: an Expo app ---
const dl = p.waitForEvent('download');
await menu(p, 'download');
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
  JSON.stringify(reactNames) === JSON.stringify(['src/App.jsx']),
  'React opens on src/App.jsx, by its path in a Vite project ' + JSON.stringify(reactNames),
);
await p.goto(BASE + '/playground?k=2#example=tempo', { waitUntil: 'networkidle' });
await kind('React Native').click();
await canvas.getByText('Updated every Friday').first().waitFor({ timeout: 40000 });
check((await p.locator('button[title="Open another design"]').textContent()).includes('Tempo'), 'on an example, React Native opens the same design made for a phone');
// Expo packages (the preview has stand-ins): the design's font files and gradients, then a page of
// its own for the blur and the mask, which no design uses
const EXPO = `import { Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';

export default function App() {
  return (
    <View className="flex-1 gap-4 p-6 pt-20">
      <BlurView intensity={40} className="h-20" />
      <MaskedView style={{ height: 60 }} maskElement={<LinearGradient colors={['black', 'transparent']} style={{ flex: 1 }} />}>
        <Text>Fades away</Text>
      </MaskedView>
    </View>
  );
}
`;
const expoWorks = () => canvas.locator('body').evaluate(() => {
  const all = [...document.querySelectorAll('#root *')].map((e) => getComputedStyle(e));
  return { fonts: [...document.fonts].filter((f) => f.status === 'loaded').length, gradient: all.some((c) => c.backgroundImage.startsWith('linear-gradient')), blur: all.some((c) => c.backdropFilter?.includes('blur')), mask: all.some((c) => (c.maskImage || c.webkitMaskImage || '').includes('gradient')) };
});
/** The page's look once `done` says so (the page before it may still be there). */
const expoOnce = async (done) => {
  let v = null;
  for (let i = 0; i < 60 && !(v && done(v)); i++) {
    await p.waitForTimeout(250);
    v = await expoWorks().catch(() => null);
  }
  return v;
};
const own = await expoOnce((v) => v.fonts > 1 && v.gradient);
check(own?.fonts > 1 && own.gradient, 'its Expo packages work: fonts and gradients ' + JSON.stringify(own));
await openTab('App.jsx');
await p.fill('.cm-editor:visible .cm-content', EXPO);
const extra = await expoOnce((v) => v.blur && v.mask);
check(extra?.blur && extra.mask, 'and a page’s own: blur and masks ' + JSON.stringify(extra));

// --- the gallery ---
await p.click('button[aria-haspopup="dialog"]:visible');
await p.click('[role="group"][aria-label="Designs for"] button:text-is("React Native")');
const cards = await p.locator('[role="dialog"][aria-label="Designs"] ul li').count();
const pics = await p.locator('[role="dialog"][aria-label="Designs"] ul img').evaluateAll((imgs) => imgs.filter((i) => i.offsetParent).map((i) => i.getAttribute('src')));
check(cards === 4 && ['atelier', 'ledger', 'tempo'].every((id) => pics.some((s) => s.startsWith('/playground/' + id))), 'the gallery’s React Native list: the blank card and the 3 React Native examples, with their pictures (' + cards + ' cards, ' + pics.join(', ') + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
