// A slider under Kbach's reset, in three browsers: the browser still draws it, track and all, and
// `accent-*` colors it (the Forms page's example).
import { chromium, firefox, webkit } from 'playwright';
import { check, finish } from './check.js';

for (const type of [chromium, firefox, webkit]) {
  const b = await type.launch();
  for (const colorScheme of ['light', 'dark']) {
    const p = await b.newPage({ viewport: { width: 1200, height: 900 }, colorScheme });
    await p.goto('http://localhost:5176/forms', { waitUntil: 'networkidle' });
    const slider = p.locator('main [data-preview-canvas] input[type=range]');
    await slider.scrollIntoViewIfNeeded();
    await p.waitForTimeout(1200); // the example rises in
    const looks = await slider.evaluate((e) => ({ appearance: getComputedStyle(e).appearance, accent: getComputedStyle(e).accentColor }));
    const png = (await slider.screenshot({ path: `shots/slider-${type.name()}-${colorScheme}.png` })).toString('base64');
    // the filled part of the track, left of the handle, is drawn in the accent color
    const pink = await p.evaluate(async (src) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + src;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d');
      c.drawImage(img, 0, 0);
      const { data } = c.getImageData(Math.round(img.width * 0.2), 0, 1, img.height);
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] > 180 && data[i + 1] < 130 && data[i + 2] > 90) n++;
      return n;
    }, png);
    check(looks.appearance === 'auto' && looks.accent === 'rgb(236, 72, 153)', `${type.name()} ${colorScheme}: the browser draws the slider, in the accent color ${JSON.stringify(looks)}`);
    // (WebKit on Windows has no colored track of its own)
    if (type !== webkit) check(pink >= 2, `${type.name()} ${colorScheme}: its track shows, filled up to the handle (${pink}px tall)`);
    await p.close();
  }
  await b.close();
}
finish();
