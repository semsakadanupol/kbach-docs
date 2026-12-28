// A design's sticky header on Desktop, drawn scaled down: scrolled, no line of the page shows
// between the browser's toolbar and the header. (The browser rounds the two apart by a pixel.)
import { chromium } from 'playwright';
import sharp from 'sharp';
import { check, finish, pageErrors } from './check.js';

const b = await chromium.launch();
await Promise.all(
  [['atelier', 'html'], ['ledger', 'react']].map(async ([id, mode]) => {
    const p = await b.newPage({ viewport: { width: 1440, height: 800 } });
    const errors = pageErrors(p);
    await p.goto(`http://localhost:5176/playground#example=${id}&mode=${mode}`, { waitUntil: 'networkidle' });
    await p.click('[aria-label="Size"] button:text-is("Desktop")');
    await p.waitForTimeout(2500);
    const canvas = p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
    const at = await (await canvas.frameElement()).boundingBox();
    check(at.width < 1200, id + ': Desktop is scaled down here (' + Math.round(at.width) + ' wide)');
    const clip = { x: Math.ceil(at.x) + 250, y: Math.floor(at.y) - 2, width: 480, height: 6 };
    const top = async (y) => {
      await canvas.evaluate((to) => scrollTo({ top: to, behavior: 'instant' }), y);
      await p.waitForTimeout(80);
      return sharp(await p.screenshot({ clip })).removeAlpha().raw().toBuffer();
    };
    const still = await top(0);
    const lines = [];
    for (let y = 400; y < 430; y++) {
      const now = await top(y);
      if (now.some((v, i) => Math.abs(v - still[i]) > 12)) lines.push(y);
    }
    check((await canvas.evaluate(() => scrollY)) === 429, id + ': the page scrolled');
    check(lines.length === 0, id + ': nothing shows above its header, wherever it’s scrolled ' + JSON.stringify(lines));
    check(errors.length === 0, id + ': no page errors ' + errors.join(' | '));
  }),
);
await b.close();
finish();
