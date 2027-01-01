// What keeps the playground light: animations in the React Native preview don't draw through React
// at every frame, a file has no editor until it's opened, and dragging the divider moves the panes
// without drawing the playground at each step.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const canvas = (p) => p.frames().find((f) => f !== p.mainFrame() && f.url() === 'about:srcdoc');
async function open(id, mode) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = pageErrors(p);
  await p.goto(`${BASE}/playground#example=${id}&mode=${mode}`, { waitUntil: 'networkidle' });
  await p.waitForSelector('.cm-content:visible');
  await p.waitForTimeout(2500);
  return { p, errors };
}

const APP = `import { useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';

export default function App() {
  const at = useRef(new Animated.Value(0)).current;
  const [on, setOn] = useState(true);
  const renders = useRef(0);
  renders.current++;
  globalThis.api = { at, setOn, renders, run: () => Animated.timing(at, { toValue: 1, duration: 500, useNativeDriver: false }).start(() => (globalThis.ended = true)) };
  const to = (a, z) => at.interpolate({ inputRange: [0, 1], outputRange: [a, z] });
  return (
    <View className="flex-1">
      <Animated.View testID="moved" className="bg-sky-6" style={[{ height: 20 }, { opacity: to(0.2, 1), width: to(10, 110), backgroundColor: to('rgb(255, 0, 0)', 'rgb(0, 0, 255)'), transform: [{ translateX: to(0, 40) }, { rotate: to('0deg', '90deg') }, { scale: to(1, 2) }] }]} />
      <Animated.View testID="other" style={{ height: 20, borderWidth: to(0, 6), opacity: at }} />
      <Animated.Text testID="switch" style={{ opacity: on ? at : 0.5 }}>words</Animated.Text>
      {on && <Animated.View testID="gone" style={{ opacity: at }}><Text>in</Text></Animated.View>}
    </View>
  );
}
`;

async function animated() {
  const { p, errors } = await open('tempo', 'native');
  const bars = () => canvas(p).evaluate(() => [...document.querySelectorAll('[style*="scaleY"]')].map((e) => e.style.transform).join());
  const first = await bars();
  await p.waitForTimeout(200);
  check(first.length > 0 && first !== (await bars()), 'Tempo: the equalizer’s bars dance');
  await p.click('.cm-content:visible');
  await p.keyboard.press('Control+A');
  await p.keyboard.insertText(APP);
  for (let i = 0; i < 80 && !(await canvas(p)?.evaluate(() => !!globalThis.api).catch(() => false)); i++) await p.waitForTimeout(100);
  await p.waitForTimeout(500);
  const look = () =>
    canvas(p).evaluate(() => {
      const of = (id) => document.querySelector('[data-testid="' + id + '"]');
      const s = getComputedStyle(of('moved'));
      return { opacity: s.opacity, width: s.width, color: s.backgroundColor, transform: of('moved').style.transform, border: getComputedStyle(of('other')).borderTopWidth, word: getComputedStyle(of('switch')).opacity, gone: !of('gone'), renders: globalThis.api.renders.current };
    });
  const start = await look();
  check(start.opacity === '0.2' && start.width === '10px' && start.color === 'rgb(255, 0, 0)' && start.border === '0px', 'an animated style starts at its value ' + JSON.stringify(start));
  await canvas(p).evaluate(() => globalThis.api.run());
  await p.waitForTimeout(900);
  const end = await look();
  check(end.opacity === '1' && end.width === '110px' && end.color === 'rgb(0, 0, 255)' && end.transform === 'translateX(40px) rotate(90deg) scale(2)', 'and ends where it goes: size, color and transform ' + JSON.stringify(end));
  check(end.border === '6px', 'a style that isn’t written directly (borderWidth) moves too: ' + end.border);
  check(end.renders === start.renders && (await canvas(p).evaluate(() => globalThis.ended === true)), 'the app wasn’t drawn again for it, and the animation says it ended');
  await canvas(p).evaluate(() => globalThis.api.setOn(false));
  await p.waitForTimeout(200);
  const off = await look();
  check(off.word === '0.5' && off.gone && off.opacity === '1' && off.width === '110px', 'drawn again: an animated style can become a plain one, the others stay where they are ' + JSON.stringify(off));
  await canvas(p).evaluate(() => globalThis.api.at.setValue(0));
  await p.waitForTimeout(200);
  const back = await look();
  check(back.opacity === '0.2' && back.word === '0.5', 'setValue() moves it at once, and leaves the plain one alone ' + JSON.stringify(back));
  check(errors.length === 0, 'no page errors ' + errors.join(' | '));
  await p.close();
}

async function panes() {
  const { p, errors } = await open('ledger', 'react');
  const editors = () => p.locator('.cm-editor').count();
  const before = await editors();
  check(before <= 3, 'a project of many files starts with the main editors only (' + before + ')');
  const width = () => p.$eval('section[aria-label="Code"]', (e) => Math.round(e.getBoundingClientRect().width));
  const device = () =>
    p.evaluate(() => {
      const d = document.querySelector('[data-device-box]').getBoundingClientRect();
      const f = document.querySelector('iframe[title="Playground canvas"]').getBoundingClientRect();
      const r = document.querySelector('section[aria-label="Result"]').getBoundingClientRect();
      return { box: Math.round(d.width), frame: Math.round(f.width), room: Math.round(r.right - d.right) };
    });
  const from = await width();
  const line = await p.locator('[role="separator"][aria-label="Resize the code and the result"]').boundingBox();
  await p.mouse.move(line.x + line.width / 2, 450);
  await p.mouse.down();
  await p.mouse.move(line.x - 100, 450, { steps: 5 });
  await p.mouse.move(line.x + line.width / 2 - 200, 450, { steps: 5 });
  await p.waitForTimeout(100);
  const during = { code: await width(), ...(await device()) };
  await p.mouse.up();
  await p.waitForTimeout(800);
  const after = { code: await width(), ...(await device()) };
  check(Math.abs(during.code - (from - 200)) <= 2 && JSON.stringify(during) === JSON.stringify(after), 'the divider: the code and the device follow the pointer, and stay where it’s let go ' + JSON.stringify({ from, during, after }));
  await p.reload({ waitUntil: 'networkidle' });
  await p.waitForTimeout(800);
  check(Math.abs((await width()) - after.code) <= 15, 'and it’s remembered');
  check(errors.length === 0, 'no page errors ' + errors.join(' | '));
  await p.close();
}

await Promise.all([animated(), panes()]);
await b.close();
finish();
