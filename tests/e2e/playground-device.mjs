// The device view as a phone (2026-12-01, the user: "improve device view change all mobile view
// with touch and the screen rotate correctly"), in real Chromium: Phone and Tablet are touch
// screens, Desktop and Fill keep the mouse (canvas-runtime.js), and Rotate turns the device.
//
// - on a phone: no hover and a coarse pointer, in CSS (hover: does nothing) and matchMedia; the
//   phone's screen; maxTouchPoints and ontouchstart; a touch cursor
// - a drag scrolls the page, as a finger does, and isn't a click on what it started on
// - Rotate: the screen and screen.orientation turn, orientationchange fires, the canvas lays out
//   at the turned size, and the device turns (drawn turned back first, then upright), never stretched
// - Desktop: the mouse again, hover: works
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
await p.click('button[role="tab"]:has-text("script")');
await p.fill(ed, '');
await p.click('button[role="tab"]:has-text("index.html")');
await p.waitForTimeout(300);
const head = /<head>[\s\S]*?<\/head>/.exec(await shown())[0];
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
await p.click('[role="group"][aria-label="Canvas size"] button[aria-label="Phone"]');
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

// a snapping carousel: a quick flick moves one card, not to the end (2026-12-01: a push as big as
// the flick skipped a card), and a flick back returns to the first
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
// a slow, held drag (2026-12-01, the user: "so buggy when am hold long not quick swap"): let go, it
// glides back to the card instead of jumping there in one frame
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
  // every frame from the release until it's back (one reading 40ms after it was a race: a smooth
  // scroll starts slowly, so it had sometimes not moved a pixel yet, 2026-12-19)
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
  const el = document.querySelector('iframe[title="Playground canvas"]').parentElement;
  // (the computed transform: the inline one is already back to none while the turn animates)
  return { transform: getComputedStyle(el).transform, w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height), sw: el.offsetWidth, sh: el.offsetHeight };
});
await p.click('button[aria-label="Rotate to landscape"]');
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
await p.click('button[aria-label="Rotate to portrait"]');
await p.waitForTimeout(900);
check((await inCanvas(() => screen.orientation.type + ' ' + window.turns)) === 'portrait-primary 2', 'Rotate back: portrait, and a second orientationchange');

// --- Desktop: the mouse again
await p.click('[role="group"][aria-label="Canvas size"] button[aria-label="Desktop"]');
await p.waitForTimeout(1200);
const desk = await inCanvas(() => ({ hover: matchMedia('(hover: hover)').matches, touch: navigator.maxTouchPoints, ontouch: 'ontouchstart' in window, cursor: getComputedStyle(document.getElementById('b')).cursor }));
check(desk?.hover && !desk?.ontouch && !/url\(/.test(desk?.cursor ?? ''), 'Desktop: a mouse that hovers, no touch, the normal cursor (' + JSON.stringify(desk) + ')');
await p.frameLocator(canvasEl).locator('#b').hover();
await p.waitForTimeout(400);
check((await bg()) !== before, 'Desktop: hover: works again (' + (await bg()) + ')');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
