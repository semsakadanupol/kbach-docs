// The devices the playground can show the result on: their screens, and what their system covers
// (status bar, camera, home bar). DeviceFrame.tsx draws them; Playground.tsx picks one.
//
// Sizes are an app's own units: points on iOS, dp on Android (what useWindowDimensions() gives),
// not the panel's pixels. A foldable has two screens, `closed` and `open`, each as it's held once
// folded or opened: an iPhone Duo and a Galaxy Z Fold8 open wider than tall.
//
// Where they come from: Apple's and Samsung's spec pages for the pixels, divided by the screen's
// scale (3 on these iPhones and the Folds; 420 dpi on a Pixel, 390 dpi on its open screen). The
// iPhone Duo's are what Xcode's simulator gives an app (466×678, 951×669), which isn't its panel
// divided by 3. The Fold8 Ultra's open screen is worked out from its pixels, not measured.

export type DeviceId = 'desktop' | 'tablet' | 'phone';
/** The frames' style: Apple's, or Android's (and a Windows browser window). */
export type DeviceSystem = 'apple' | 'android';
/** Android's navigation: gestures, or the 3 buttons. */
export type NavMode = 'gestures' | 'buttons';

export interface Hardware {
  bezel: number;
  /** the screen's corners: top left, top right, bottom right, bottom left */
  glass: readonly [number, number, number, number];
  /** the status bar's height, upright and turned */
  status: number;
  statusTurned: number;
  /** an iPhone Duo's column on the right, with the status bar and the camera (at the top once turned) */
  rail: number;
  /** the home bar's room, upright and turned */
  home: number;
  homeTurned: number;
  /** turned, the room beside the camera */
  side: number;
  /** a big screen: Android's 3 buttons stay at the bottom when it's turned */
  big: boolean;
  /** where the camera is on the top edge, 0 to 1 (null: none to see) */
  camera: number | null;
  /** an open foldable: the hinge shows at the middle of the frame */
  hinge: boolean;
}

export interface Screen {
  w: number;
  h: number;
  hardware: Hardware;
}

export interface Model {
  id: string;
  name: string;
  closed: Screen;
  /** a foldable's inner screen */
  open?: Screen;
}

const corners = (r: number) => [r, r, r, r] as const;
const IPHONE: Hardware = { bezel: 14, glass: corners(47), status: 47, statusTurned: 24, rail: 0, home: 34, homeTurned: 21, side: 48, big: false, camera: 0.5, hinge: false };
const IPAD: Hardware = { bezel: 16, glass: corners(18), status: 24, statusTurned: 24, rail: 0, home: 20, homeTurned: 20, side: 0, big: true, camera: null, hinge: false };
const ANDROID: Hardware = { bezel: 10, glass: corners(34), status: 32, statusTurned: 26, rail: 0, home: 24, homeTurned: 20, side: 32, big: false, camera: 0.5, hinge: false };
const ANDROID_TABLET: Hardware = { bezel: 18, glass: corners(14), status: 28, statusTurned: 28, rail: 0, home: 24, homeTurned: 24, side: 0, big: true, camera: null, hinge: false };
/** An open Android foldable: a big screen with a camera hole on its right half. */
const ANDROID_OPEN: Hardware = { ...ANDROID, glass: corners(26), big: true, camera: 0.75, hinge: true };
/** An iPhone Duo, closed. Its insets were measured upright; turned, they're taken to be the open screen's. */
const DUO: Hardware = { bezel: 10, glass: [8, 55, 55, 8], status: 0, statusTurned: 82, rail: 84, home: 34, homeTurned: 34, side: 0, big: false, camera: 0.5, hinge: false };
/** Open: its camera is under the screen. */
const DUO_OPEN: Hardware = { ...DUO, glass: corners(55), big: true, camera: null, hinge: true };

/** A newer iPhone: a taller status bar, for its Dynamic Island. */
const iphone = (id: string, name: string, w: number, h: number, status = 62): Model => ({ id, name, closed: { w, h, hardware: { ...IPHONE, glass: corners(55), status, side: status } } });
const plain = (id: string, name: string, w: number, h: number, hardware: Hardware): Model => ({ id, name, closed: { w, h, hardware } });
const fold = (id: string, name: string, closed: [number, number], open: [number, number], hw: Hardware, openHw: Hardware): Model => ({
  id,
  name,
  closed: { w: closed[0], h: closed[1], hardware: hw },
  open: { w: open[0], h: open[1], hardware: openHw },
});

/**
 * Each system's models, the first one shown until the reader picks another. The first ones are the
 * same size in both systems, so a link lays out the same for every reader.
 */
export const MODELS: Record<DeviceSystem, Record<'phone' | 'tablet', readonly Model[]>> = {
  apple: {
    phone: [
      plain('phone', 'Phone', 390, 844, IPHONE),
      iphone('iphone-18-pro', 'iPhone 18 Pro', 402, 874),
      iphone('iphone-air', 'iPhone Air', 420, 912, 68),
      iphone('iphone-18-pro-max', 'iPhone 18 Pro Max', 440, 956),
      fold('iphone-duo', 'iPhone Duo', [466, 678], [951, 669], DUO, DUO_OPEN),
    ],
    tablet: [
      plain('tablet', 'Tablet', 768, 1024, IPAD),
      plain('ipad-mini', 'iPad mini', 744, 1133, IPAD),
      plain('ipad-air', 'iPad Air 11″', 820, 1180, IPAD),
      plain('ipad-pro', 'iPad Pro 13″', 1032, 1376, IPAD),
    ],
  },
  android: {
    phone: [
      plain('phone', 'Phone', 390, 844, ANDROID),
      plain('galaxy-s', 'Galaxy S26', 360, 780, ANDROID),
      plain('pixel', 'Pixel 10', 411, 923, ANDROID),
      plain('pixel-xl', 'Pixel 10 Pro XL', 448, 997, ANDROID),
      plain('galaxy-flip', 'Galaxy Z Flip8', 411, 960, ANDROID),
      fold('galaxy-fold', 'Galaxy Z Fold8', [416, 657], [816, 616], ANDROID, ANDROID_OPEN),
      fold('galaxy-fold-ultra', 'Galaxy Z Fold8 Ultra', [411, 960], [752, 835], ANDROID, ANDROID_OPEN),
      fold('pixel-fold', 'Pixel 10 Pro Fold', [411, 901], [852, 883], ANDROID, ANDROID_OPEN),
    ],
    tablet: [plain('tablet', 'Tablet', 768, 1024, ANDROID_TABLET), plain('pixel-tablet', 'Pixel Tablet', 800, 1280, ANDROID_TABLET)],
  },
};

const DESKTOP: Screen = { w: 1280, h: 800, hardware: { ...IPAD, bezel: 0 } };

/** Desktop's window can be resized, within these; `size` is its first. */
export const WINDOW = { size: { w: DESKTOP.w, h: DESKTOP.h }, least: { w: 320, h: 320 }, most: { w: 2560, h: 1600 } } as const;
/** A size a window can have: whole pixels, not too small or too big. */
export const windowSize = (w: number, h: number) => ({
  w: Math.round(Math.min(WINDOW.most.w, Math.max(WINDOW.least.w, w || WINDOW.size.w))),
  h: Math.round(Math.min(WINDOW.most.h, Math.max(WINDOW.least.h, h || WINDOW.size.h))),
});

/** The model picked for a phone or a tablet (an id it doesn't know: the first one). */
export function modelOf(system: DeviceSystem, device: 'phone' | 'tablet', id: string | undefined): Model {
  const list = MODELS[system][device];
  return list.find((m) => m.id === id) ?? list[0];
}

/** The model, its screen in use (as it's held before Rotate) and the page's size; no model for Desktop, which is as big as its `window`. */
export function deviceView(device: DeviceId, system: DeviceSystem, id: string | undefined, unfolded: boolean, turned: boolean, window: { w: number; h: number } = WINDOW.size): { model: Model | null; screen: Screen; dims: { w: number; h: number } } {
  const model = device === 'desktop' ? null : modelOf(system, device, id);
  if (!model) return { model, screen: DESKTOP, dims: window };
  const screen = (unfolded && model.open) || model.closed;
  return { model, screen, dims: turned ? { w: screen.h, h: screen.w } : { w: screen.w, h: screen.h } };
}

/** The browser window's tab row and toolbar. */
export const BROWSER_BAR = 74;
/** Android's 3-button bar: its height, or its width on the side of a turned phone. */
export const BUTTON_BAR = 48;

export interface Insets {
  t: number;
  r: number;
  b: number;
  l: number;
}

/** Whether the device has Android's 3 buttons (an iPhone has gestures only). */
export const threeButtons = (system: DeviceSystem, nav: NavMode) => system === 'android' && nav === 'buttons';
/** Whether they're on the right: a turned phone's (a big screen keeps them at the bottom). */
export const buttonsOnSide = (hw: Hardware, turned: boolean, system: DeviceSystem, nav: NavMode) => threeButtons(system, nav) && !hw.big && turned;

/**
 * What an app's safe area keeps clear of, in the device's own units: the status bar, the camera,
 * the home bar or the 3 buttons. A web page sits inside it. Zero for Desktop.
 */
export function safeAreaInsets(device: DeviceId, screen: Screen | null, turned: boolean, system: DeviceSystem, nav: NavMode = 'gestures'): Insets {
  if (!screen || (device !== 'phone' && device !== 'tablet')) return { t: 0, r: 0, b: 0, l: 0 };
  const hw = screen.hardware;
  const side = buttonsOnSide(hw, turned, system, nav);
  return {
    t: turned ? hw.statusTurned : hw.status,
    r: side ? BUTTON_BAR : turned ? 0 : hw.rail,
    b: side ? 0 : threeButtons(system, nav) ? BUTTON_BAR : turned ? hw.homeTurned : hw.home,
    l: turned ? hw.side : 0,
  };
}

/** The frame's room around the page. `under`: it draws under the bars, so there's only the bezel. */
export function deviceInsets(device: DeviceId, screen: Screen | null, turned: boolean, under: boolean, system: DeviceSystem, nav: NavMode = 'gestures'): Insets {
  if (device === 'desktop') return { t: BROWSER_BAR + 1, r: 1, b: 1, l: 1 };
  if (!screen) return { t: 0, r: 0, b: 0, l: 0 };
  const b = screen.hardware.bezel;
  const s = under ? { t: 0, r: 0, b: 0, l: 0 } : safeAreaInsets(device, screen, turned, system, nav);
  return { t: b + s.t, r: b + s.r, b: b + s.b, l: b + s.l };
}

/** The screen's corners as CSS, `more` px rounder; turned, its top goes to the left. */
export function cornerRadius(hw: Hardware, turned: boolean, more = 0): string {
  const [tl, tr, br, bl] = hw.glass;
  return (turned ? [tr, br, bl, tl] : [tl, tr, br, bl]).map((r) => r + more + 'px').join(' ');
}
