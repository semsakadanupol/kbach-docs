// The device view, in real Chromium: Phone and Tablet are touch screens, Desktop and Fill keep the
// mouse (canvas-runtime.js), and Rotate turns the device.
//
// - on a phone: no hover and a coarse pointer, in CSS and matchMedia; the phone's screen;
//   maxTouchPoints and ontouchstart; a touch cursor
// - a drag scrolls the page, as a finger does, and isn't a click on what it started on
// - Rotate: the screen and screen.orientation turn, orientationchange fires, the canvas lays out
//   at the turned size, and the device turns without stretching
// - Desktop: the mouse again, hover: works
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { openFile } from './studio.js';

const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
const errors = pageErrors(p);
await p.goto('http://localhost:5176/playground', { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector('.cm-content');
await p.waitForTimeout(1200);

const ed = '.cm-editor:visible .cm-content';
const shown = () => p.evaluate(() => [...document.querySelectorAll('.cm-editor:not(.hidden) .cm-line')].filter((l) => l.offsetParent).map((l) => l.textContent).join('\n'));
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
const canvasEl = 'iframe[title="Playground canvas"]';

// a page with a hover button, a tall body to scroll, and a script that counts clicks and turns
await openFile(p, 'script');
await p.fill(ed, '');
await openFile(p, 'index.html');
await p.waitForTimeout(300);
await p.click('.cm-editor:visible .cm-foldPlaceholder'); // (the head is folded)
// (without viewport-fit=cover, so the page sits between the phone's bars; playground-phone-feel.mjs has the other kind)
const head = /<head>[\s\S]*?<\/head>/.exec(await shown())[0].replace(', viewport-fit=cover', '');
await p.fill(
  ed,
  '<!doctype html>\n<html>\n' +
    head +
    '\n<body>\n<button id="b" class="bg-blue-6 p-4 text-white hover:bg-red-6">tap</button>\n' +
    '<div id="snap" class="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto"><div class="h-24 w-4/5 shrink-0 snap-center bg-sky-6"></div><div class="h-24 w-4/5 shrink-0 snap-center bg-violet-6"></div><div class="h-24 w-4/5 shrink-0 snap-center bg-pink-6"></div></div>\n' +
    '<div class="h-[3000px]"></div>\n' +
    '<script>window.clicks = 0; window.turns = 0; document.getElementById("b").addEventListener("click", () => clicks++); addEventListener("orientationchange", () => turns++); screen.orientation.addEventListener("change", () => (window.oturns = (window.oturns || 0) + 1));</script>\n' +
    '</body>\n</html>',
);
await p.waitForTimeout(2500);

// --- Phone
await p.click('[aria-label="Size"] button:text-is("Phone")');
await p.waitForTimeout(1200);
const phone = await inCanvas(() => ({
  hover: matchMedia('(hover: hover)').matches,
  noHover: matchMedia('(hover: none)').matches,
  coarse: matchMedia('(pointer: coarse)').matches,
  screen: screen.width + 'x' + screen.height,
  inner: innerWidth,
  touchPoints: navigator.maxTouchPoints,
  ontouch: 'ontouchstart' in window,
  type: screen.orientation.type,
  cursor: getComputedStyle(document.getElementById('b')).cursor,
}));
check(phone && !phone.hover && phone.noHover && phone.coarse, 'Phone: matchMedia says no hover and a coarse pointer (' + JSON.stringify(phone && { hover: phone.hover, coarse: phone.coarse }) + ')');
check(phone?.screen === '390x844' && phone?.inner === 390 && phone?.type === 'portrait-primary', "Phone: the phone's screen, portrait (" + phone?.screen + ', ' + phone?.type + ')');
check(phone?.touchPoints === 5 && phone?.ontouch, 'Phone: maxTouchPoints and ontouchstart say touch');
check(/url\(/.test(phone?.cursor ?? ''), 'Phone: a touch cursor, not the arrow');

const bg = () => inCanvas(() => getComputedStyle(document.getElementById('b')).backgroundColor);
const before = await bg();
await p.frameLocator(canvasEl).locator('#b').hover();
await p.waitForTimeout(300);
check((await bg()) === before, 'Phone: pointing at a hover: button changes nothing, a touch screen has no hover (' + (await bg()) + ')');

// a drag up from the button scrolls the page, and isn't a click on it
const box = await p.frameLocator(canvasEl).locator('#b').boundingBox();
await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await p.mouse.down();
for (let i = 1; i <= 10; i++) await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - i * 25, { steps: 2 });
await p.mouse.up();
await p.waitForTimeout(900);
const after = await inCanvas(() => ({ y: scrollY, clicks: window.clicks }));
check(after?.y > 150, 'Phone: a drag scrolls the page, as a finger does (' + after?.y + 'px, the drag was 250 at this scale)');
check(after?.clicks === 0, 'Phone: the drag is not a click on the button it started on (' + after?.clicks + ')');
await inCanvas(() => scrollTo(0, 0));
await p.waitForTimeout(200);
await p.frameLocator(canvasEl).locator('#b').click();
check((await inCanvas(() => window.clicks)) === 1, 'Phone: a tap (no drag) still clicks');

// a snapping carousel: a quick flick moves one card, not more, and a flick back returns to the
// first
const snapBox = await p.frameLocator(canvasEl).locator('#snap').boundingBox();
const flick = async (dx) => {
  const y = snapBox.y + snapBox.height / 2;
  const x0 = snapBox.x + snapBox.width / 2;
  await p.mouse.move(x0, y);
  await p.mouse.down();
  for (let i = 1; i <= 6; i++) await p.mouse.move(x0 + (dx * i) / 6, y, { steps: 2 });
  await p.mouse.up();
  await p.waitForTimeout(1200);
  return inCanvas(() => {
    const s = document.getElementById('snap');
    return { left: Math.round(s.scrollLeft), max: s.scrollWidth - s.clientWidth, snap: s.style.scrollSnapType };
  });
};
const next = await flick(-120);
check(next.left > 0 && next.left < next.max - 10 && next.snap === '', 'Phone: a flick on a snapping carousel moves one card, not to the end (' + next.left + ' of ' + next.max + ')');
check((await flick(140)).left === 0, 'Phone: a flick back returns to the first card');
// a slow, held drag: let go, it glides back to the card instead of jumping there in one frame
{
  const y = snapBox.y + snapBox.height / 2;
  let x = snapBox.x + snapBox.width * 0.7;
  await p.mouse.move(x, y);
  await p.mouse.down();
  for (let i = 0; i < 30; i++) {
    x -= 2;
    await p.mouse.move(x, y);
    await p.waitForTimeout(16);
  }
  await p.waitForTimeout(400);
  // every frame from the release until it's back (a single reading would race: a smooth scroll
  // starts slowly)
  const held = await inCanvas(() => {
    const box = document.getElementById('snap');
    window.glide = [];
    (function frame() {
      window.glide.push(Math.round(box.scrollLeft));
      if (box.scrollLeft > 0) requestAnimationFrame(frame);
    })();
    return box.scrollLeft;
  });
  await p.mouse.up();
  let glide = [];
  for (let i = 0; i < 60 && glide.at(-1) !== 0; i++) {
    await p.waitForTimeout(50);
    glide = await inCanvas(() => window.glide);
  }
  const between = new Set(glide.filter((left) => left > 2 && left < held)).size;
  check(held > 30 && between >= 3 && glide.at(-1) === 0, 'Phone: let go after a slow, held drag, the carousel glides back to the card, no jump (' + JSON.stringify({ held, between, end: glide.at(-1) }) + ')');
}

// --- Rotate
const deviceBox = () => p.evaluate(() => {
  const el = document.querySelector('[data-device-box]');
  // (the page's own drawing: the frame around it isn't 844:390)
  const page = document.querySelector('iframe[title="Playground canvas"]').getBoundingClientRect();
  // (the computed transform: the inline one is already back to none while the turn animates)
  return { transform: getComputedStyle(el).transform, w: Math.round(page.width), h: Math.round(page.height), sw: el.offsetWidth, sh: el.offsetHeight };
});
await p.click('button[aria-label="Turn it on its side"]');
await p.waitForTimeout(80);
const mid = await deviceBox();
await p.waitForTimeout(900);
const end = await deviceBox();
const turned = await inCanvas(() => ({ screen: screen.width + 'x' + screen.height, inner: innerWidth, type: screen.orientation.type, angle: screen.orientation.angle, turns: window.turns, oturns: window.oturns, orientation: window.orientation }));
check(turned?.screen === '844x390' && turned?.inner === 844, 'Rotate: the screen and the canvas are 844 wide (' + turned?.screen + ', ' + turned?.inner + ')');
check(turned?.type === 'landscape-primary' && turned?.angle === 90 && turned?.orientation === 90, 'Rotate: screen.orientation and window.orientation are landscape (' + turned?.type + ', ' + turned?.angle + ')');
check(turned?.turns === 1 && turned?.oturns === 1, 'Rotate: orientationchange and screen.orientation change fire once each (' + turned?.turns + ', ' + turned?.oturns + ')');
check(mid.transform !== 'none' && mid.sw > mid.sh, 'Rotate: the device turns, its new landscape shape drawn turned (' + mid.transform + ', ' + mid.sw + '×' + mid.sh + ')');
check(end.transform === 'none' && end.w > end.h && Math.abs(end.w / end.h - 844 / 390) < 0.02, 'Rotate: and ends upright, 844:390, never stretched (' + end.w + '×' + end.h + ')');
await p.click('button[aria-label="Turn it upright"]');
await p.waitForTimeout(900);
check((await inCanvas(() => screen.orientation.type + ' ' + window.turns)) === 'portrait-primary 2', 'Rotate back: portrait, and a second orientationchange');

// --- Desktop: the mouse again, and never turned, not even after a turned phone
await p.click('button[aria-label="Turn it on its side"]');
await p.click('[aria-label="Size"] button:text-is("Desktop")');
await p.waitForTimeout(1200);
const kept = await inCanvas(() => ({ wide: innerWidth > innerHeight, angle: screen.orientation.angle }));
check((await p.locator('button[aria-label^="Turn it"]').count()) === 0 && kept.wide && kept.angle === 0, 'Desktop: no Rotate button, and wider than tall after a turned phone (' + JSON.stringify(kept) + ')');
await p.click('[aria-label="Size"] button:text-is("Phone")');
await p.click('button[aria-label="Turn it upright"]');
await p.click('[aria-label="Size"] button:text-is("Desktop")');
await p.waitForTimeout(1200);
const desk = await inCanvas(() => ({ hover: matchMedia('(hover: hover)').matches, touch: navigator.maxTouchPoints, ontouch: 'ontouchstart' in window, cursor: getComputedStyle(document.getElementById('b')).cursor }));
check(desk?.hover && !desk?.ontouch && !/url\(/.test(desk?.cursor ?? ''), 'Desktop: a mouse that hovers, no touch, the normal cursor (' + JSON.stringify(desk) + ')');
await p.frameLocator(canvasEl).locator('#b').hover();
await p.waitForTimeout(400);
check((await bg()) !== before, 'Desktop: hover: works again (' + (await bg()) + ')');

// --- the device drawn around the page (DeviceFrame.tsx), in the reader's own system's style: a
// browser window on a desktop, with the address a dev server gives; a phone's status bar, camera
// and home bar, around the page, which keeps its size
const frameText = () => p.evaluate(() => document.querySelector('[data-device-box]').innerText.replace(/\s+/g, ' ').trim());
const own = await p.evaluate(() => (/iPhone|iPad|iPod|Macintosh|Mac OS X/.test(navigator.userAgent) ? 'apple' : 'android'));
check((await p.getAttribute('[data-device-box]', 'data-system')) === own, 'the devices start in the reader’s own system’s style (' + own + ')');
check(/localhost:3000/.test(await frameText()), 'Desktop: a browser window, its address localhost:3000 (npx serve) (' + (await frameText()).slice(0, 80) + ')');
await p.click('[aria-label="Size"] button:text-is("Phone")');
await p.waitForTimeout(1200);
const phoneFrame = () =>
  p.evaluate(() => {
    const box = document.querySelector('[data-device-box]');
    const page = box.querySelector('iframe').getBoundingClientRect();
    const r = box.getBoundingClientRect();
    const bar = box.querySelector('[data-status-bar]');
    const camera = box.querySelector('[data-camera]')?.getBoundingClientRect();
    return {
      text: bar?.innerText.trim() ?? '',
      // (each icon drawn at its size: a class Kbach didn't find would leave it a dot)
      icons: [...(bar?.querySelectorAll('svg') ?? [])].map((s) => Math.round(s.getBoundingClientRect().height / (box.firstElementChild.getBoundingClientRect().width / box.firstElementChild.offsetWidth))),
      inBox: !!bar && bar.getBoundingClientRect().right <= r.right && bar.getBoundingClientRect().height > 0,
      cameraLeft: camera ? camera.right <= page.left + 1 : null,
      above: page.top - r.top,
      below: r.bottom - page.bottom,
    };
  });
for (const sys of ['android', 'apple']) {
  await p.click('[aria-label="Device style"] button:nth-child(' + (sys === 'apple' ? 1 : 2) + ')');
  await p.waitForTimeout(700);
  const up = await phoneFrame();
  check(up.text.startsWith('9:41') && up.icons.length === 3 && up.icons.every((h) => h >= 8) && up.above > up.below && up.below > 10, sys + ' phone: the status bar (9:41 and its icons) over the page, the home bar under it (' + JSON.stringify(up) + ')');
  await p.click('button[aria-label="Turn it on its side"]');
  await p.waitForTimeout(900);
  const turned = await phoneFrame();
  check(turned.text.startsWith('9:41') && turned.inBox && turned.icons.every((h) => h >= 8) && turned.cameraLeft === true, sys + ' phone, turned: the status bar is still there, clear of the corners, and the camera is on the left (' + JSON.stringify(turned) + ')');
  check((await inCanvas(() => innerWidth + 'x' + innerHeight)) === '844x390', sys + ' phone, turned: the page keeps 844×390');
  await p.click('button[aria-label="Turn it upright"]');
  await p.waitForTimeout(900);
}
check((await inCanvas(() => innerWidth + 'x' + innerHeight)) === '390x844' && (await p.evaluate(() => localStorage.getItem('kbach-playground-system'))) === 'apple', 'the page keeps the phone’s 390×844 in both styles; the style picked is remembered');

// Android's two kinds of navigation: gestures (a thin bar) or 3 buttons (back, home, recents: at
// the bottom, on the right once turned); an iPhone has gestures only, so there's no switch for it
check((await p.locator('[aria-label="Android navigation"]').count()) === 0, 'iOS: no navigation switch (an iPhone has gestures only)');
await p.click('[aria-label="Device style"] button:nth-child(2)');
await p.click('[aria-label="Android navigation"] button:has-text("3 buttons")');
await p.waitForTimeout(700);
const navBar = () =>
  p.evaluate(() => {
    const box = document.querySelector('[data-device-box]');
    const bar = box.querySelector('[data-button-bar]')?.getBoundingClientRect();
    const page = box.querySelector('iframe').getBoundingClientRect();
    return bar
      ? { buttons: box.querySelector('[data-button-bar]').children.length, gesture: !!box.querySelector('[data-gesture-bar]'), below: bar.top >= page.bottom - 1, right: bar.left >= page.right - 1, tall: bar.height > bar.width }
      : null;
  });
const upright = await navBar();
check(upright?.buttons === 3 && !upright.gesture && upright.below, 'Android, 3 buttons: back, home and recents under the page, no gesture bar (' + JSON.stringify(upright) + ')');
await p.click('button[aria-label="Turn it on its side"]');
await p.waitForTimeout(900);
const sideways = await navBar();
check(sideways?.right && sideways.tall && (await inCanvas(() => innerWidth + 'x' + innerHeight)) === '844x390', 'Android, 3 buttons, turned: the buttons go down the right side; the page keeps 844×390 (' + JSON.stringify(sideways) + ')');
await p.click('button[aria-label="Turn it upright"]');
await p.click('[aria-label="Android navigation"] button:has-text("Gestures")');
await p.waitForTimeout(700);
check((await navBar()) === null && (await p.locator('[data-device-box] [data-gesture-bar]').count()) === 1 && (await p.evaluate(() => localStorage.getItem('kbach-playground-nav'))) === 'gestures', 'Gestures: the thin bar again, and the choice is remembered');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
