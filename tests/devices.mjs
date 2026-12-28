// The playground's phones, foldables and tablets (src/playground/devices.ts): their sizes, what
// their bars cover, held upright, turned and opened. Node runs the TypeScript file as it is.
import { MODELS, cornerRadius, deviceInsets, deviceView, safeAreaInsets } from '../src/playground/devices.ts';

let failures = 0;
const check = (ok, msg) => {
  console.log((ok ? 'OK   ' : 'FAIL ') + msg);
  if (!ok) failures++;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const view = (system, id, open = false, turned = false, device = 'phone') => deviceView(device, system, id, open, turned);
const safe = (system, id, open, turned, nav) => safeAreaInsets('phone', view(system, id, open, turned).screen, turned, system, nav);

for (const [system, kinds] of Object.entries(MODELS))
  for (const [device, list] of Object.entries(kinds)) {
    check(new Set(list.map((m) => m.id)).size === list.length && new Set(list.map((m) => m.name)).size === list.length, system + ' ' + device + ': every model has its own id and name');
    check(list.every((m) => m.closed.w < m.closed.h), system + ' ' + device + ': every closed screen is held upright');
    check(list.every((m) => !m.open || (m.open.w >= 600 && m.open.hardware.hinge && m.open.hardware.big)), system + ' ' + device + ': every open screen is at least 600 wide, with a hinge');
  }
for (const device of ['phone', 'tablet'])
  check(same(view('apple', undefined, false, false, device).dims, view('android', undefined, false, false, device).dims), 'the ' + device + ' shown at first is the same size in both systems');

check(same(view('apple', 'iphone-duo').dims, { w: 466, h: 678 }) && same(view('apple', 'iphone-duo', true).dims, { w: 951, h: 669 }), 'iPhone Duo: 466×678 closed, 951×669 open');
check(same(view('apple', 'iphone-duo', true, true).dims, { w: 669, h: 951 }), 'iPhone Duo, open and turned: 669×951');
check(same(safe('apple', 'iphone-duo', false, false), { t: 0, r: 84, b: 34, l: 0 }) && same(safe('apple', 'iphone-duo', true, false), { t: 0, r: 84, b: 34, l: 0 }), 'iPhone Duo: its bars are a column on the right, not at the top');
check(same(safe('apple', 'iphone-duo', true, true), { t: 82, r: 0, b: 34, l: 0 }), 'iPhone Duo, open and turned: the bars are at the top');
check(cornerRadius(view('apple', 'iphone-duo').screen.hardware, true) === '55px 55px 8px 8px', 'turned, its square corners (the hinge’s) are at the bottom');

check(view('android', 'galaxy-fold', true).dims.w > view('android', 'galaxy-fold', true).dims.h && view('android', 'pixel-fold', true).dims.w < view('android', 'pixel-fold', true).dims.h, 'a Galaxy Z Fold8 opens wider than tall, a Pixel Fold taller than wide');
check(safe('android', 'galaxy-fold', false, true, 'buttons').r === 48 && safe('android', 'galaxy-fold', true, true, 'buttons').r === 0 && safe('android', 'galaxy-fold', true, true, 'buttons').b === 48, 'the 3 buttons go to the side of a turned phone, and stay at the bottom of an open one');
check(same(view('android', 'pixel', true).dims, { w: 411, h: 923 }), 'unfolding changes nothing on a phone that has no second screen');
check(view('apple', 'galaxy-fold').model.id === 'phone', 'an id the system doesn’t have gives its first model');
check(same(view('apple', undefined, false, false, 'desktop').dims, { w: 1280, h: 800 }), 'Desktop is 1280×800');
check(same(deviceInsets('phone', view('apple', 'iphone-duo').screen, false, true, 'apple'), { t: 10, r: 10, b: 10, l: 10 }), 'an app draws under the bars: only the bezel is around it');

console.log(failures ? '\n' + failures + ' failed' : '\nall passed');
process.exit(failures ? 1 : 0);
