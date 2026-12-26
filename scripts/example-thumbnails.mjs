// Makes the examples gallery's pictures: public/playground/<id>.jpg and <id>-dark.jpg. An HTML
// or React example is shown at 1280×800 on the Desktop, half size; a React Native example is the
// phone in its frame, in a 16:10 picture like the others. Run after adding or changing an
// example:
//
//   npm run build && node scripts/example-thumbnails.mjs [id…]
//
// It serves out/ on port 5179 and loads Google Fonts, so it needs the network.
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'playground');
mkdirSync(outDir, { recursive: true });
const PORT = 5179;
const server = await serve(join(root, 'out'), PORT);

// the examples: each folder of content/playground with an example.json (or only those named)
const examplesDir = join(root, 'content', 'playground');
const only = process.argv.slice(2);
const examples = readdirSync(examplesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(examplesDir, d.name, 'example.json')))
  .map((d) => ({ id: d.name, kind: JSON.parse(readFileSync(join(examplesDir, d.name, 'example.json'), 'utf8')).kind }))
  .filter((e) => !only.length || only.includes(e.id));

const browser = await chromium.launch();
// wide and tall enough that the preview shows a 1280×800 desktop at full size; half-size pictures
const page = await browser.newPage({ viewport: { width: 2700, height: 1150 }, deviceScaleFactor: 0.5 });
for (const { id, kind } of examples) {
  const native = kind === 'native';
  for (const dark of [false, true]) {
    // the site's mode too, so the preview's background matches the page in the picture
    await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light' });
    const name = id + (dark ? '-dark' : '');
    // (a query of its own: changing only the #hash would keep the page that is already open)
    await page.goto(`http://localhost:${PORT}/playground?thumbnail=${name}#example=${id}`, { waitUntil: 'networkidle' });
    await page.locator(`button[aria-label="${native ? 'Phone' : 'Desktop'}"]`).click();
    const toggle = page.locator(dark ? 'button[aria-label="Preview in dark mode"]' : 'button[aria-label="Preview in light mode"]');
    if (await toggle.count()) await toggle.click();
    const frame = page.locator('iframe[title="Playground canvas"]');
    if (native) await frame.contentFrame().locator('#root > *').first().waitFor({ timeout: 30000 });
    // the page's fonts, entrance animations and script
    await page.waitForTimeout(2500);
    const path = join(outDir, name + '.jpg');
    if (native) {
      // the phone in its frame, in the middle of a 16:10 picture
      const box = await page.locator('[data-device-box]').boundingBox();
      const h = box.height + 48;
      const w = h * 1.6;
      await page.screenshot({ path, type: 'jpeg', quality: 78, scale: 'device', clip: { x: box.x + box.width / 2 - w / 2, y: box.y - 24, width: w, height: h } });
    } else {
      const box = await frame.boundingBox();
      if (Math.round(box.width) !== 1280) console.warn(`${id}: the preview is ${Math.round(box.width)}px wide, not 1280`);
      await frame.screenshot({ path, type: 'jpeg', quality: 78, scale: 'device' });
    }
    console.log('wrote public/playground/' + name + '.jpg');
  }
}
await browser.close();
server.close();
