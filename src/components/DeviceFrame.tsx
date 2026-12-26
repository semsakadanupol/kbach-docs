'use client';

import type { ReactNode, RefObject } from 'react';
import { clsx } from '@kbach/react';
import { ArrowLeftIcon, ArrowRightIcon, ReloadIcon } from './icons';

// The device drawn around the playground's preview, in the reader's own system's style: Apple's
// (an iPhone, an iPad, a Mac's browser window) or everyone else's (an Android phone and tablet, a
// browser window as Windows draws it). The page inside keeps the device's size in both styles,
// so a link lays out the same for every reader; the frame is drawn around the page, not taken
// from it.
//
// Android has two kinds of navigation, as its settings call them: gestures (a thin bar to swipe)
// and 3-button (back, home, recents: a taller bar, on the right of a turned phone). An iPhone
// has gestures only.
//
// A web page on a phone or a tablet sits between the status bar and the home bar (and beside the
// camera, turned), as a browser puts it: the bars take the color at the page's edge (the canvas
// reports it: canvas-runtime.js, page). A React Native app draws under them, as an app does, so
// they lie over it.

export type DeviceId = 'fill' | 'desktop' | 'tablet' | 'phone';
/** The frames' style: Apple's, or Android's (and a Windows browser window). */
export type DeviceSystem = 'apple' | 'android';
/** Android's navigation: gestures, or the 3 buttons. */
export type NavMode = 'gestures' | 'buttons';

/** Android's 3-button bar: its height, or its width on the side of a turned phone. */
const BUTTON_BAR = 48;

/** The reader's own system, from the browser: Apple's for a Mac, an iPhone or an iPad, else Android's. */
export function ownSystem(): DeviceSystem {
  if (typeof navigator === 'undefined') return 'apple';
  return /iPhone|iPad|iPod|Macintosh|Mac OS X/.test(navigator.userAgent) ? 'apple' : 'android';
}

/** What a device of each system is called, for the switch. */
export const SYSTEM_NAMES: Record<DeviceSystem, { handheld: string; desktop: string }> = {
  apple: { handheld: 'iOS', desktop: 'macOS' },
  android: { handheld: 'Android', desktop: 'Windows' },
};

/** What the canvas says about the page: its title, and the colors at its top and bottom edges. */
export interface PageLook {
  title: string;
  top: string;
  bottom: string;
}

interface Hardware {
  bezel: number;
  /** the screen's corner radius */
  glass: number;
  /** the status bar's height, upright and turned */
  status: number;
  statusTurned: number;
  /** the home bar's room, upright and turned */
  home: number;
  homeTurned: number;
  /** turned, the room beside the camera (a phone's) */
  side: number;
}

const HARDWARE: Record<DeviceSystem, { phone: Hardware; tablet: Hardware }> = {
  apple: {
    phone: { bezel: 14, glass: 47, status: 47, statusTurned: 24, home: 34, homeTurned: 21, side: 48 },
    tablet: { bezel: 16, glass: 18, status: 24, statusTurned: 24, home: 20, homeTurned: 20, side: 0 },
  },
  android: {
    phone: { bezel: 10, glass: 34, status: 32, statusTurned: 26, home: 24, homeTurned: 20, side: 32 },
    tablet: { bezel: 18, glass: 14, status: 28, statusTurned: 28, home: 24, homeTurned: 24, side: 0 },
  },
};

/** The browser window's tab row and toolbar. */
const BROWSER_BAR = 74;

/**
 * The frame's room around the page, in the device's own pixels. `app`: an app draws under the
 * bars, so there's only the bezel.
 */
export function deviceInsets(device: DeviceId, landscape: boolean, app: boolean, system: DeviceSystem, nav: NavMode = 'gestures'): { t: number; r: number; b: number; l: number } {
  if (device === 'phone' || device === 'tablet') {
    const hw = HARDWARE[system][device];
    const b = hw.bezel;
    if (app) return { t: b, r: b, b, l: b };
    const side = buttonsOnSide(device, landscape, system, nav);
    return {
      t: b + (landscape ? hw.statusTurned : hw.status),
      r: b + (side ? BUTTON_BAR : 0),
      b: b + (side ? 0 : threeButtons(system, nav) ? BUTTON_BAR : landscape ? hw.homeTurned : hw.home),
      l: b + (landscape ? hw.side : 0),
    };
  }
  if (device === 'desktop') return { t: BROWSER_BAR + 1, r: 1, b: 1, l: 1 };
  return { t: 0, r: 0, b: 0, l: 0 };
}

/**
 * What an app's safe area keeps clear of, in the device's own pixels: the status bar, the camera,
 * the home bar or the 3 buttons. It's where a web page sits (the bars are around it), so it's
 * that room less the bezel. Zero for Desktop and Fill.
 */
export function safeAreaInsets(device: DeviceId, landscape: boolean, system: DeviceSystem, nav: NavMode = 'gestures'): { t: number; r: number; b: number; l: number } {
  if (device !== 'phone' && device !== 'tablet') return { t: 0, r: 0, b: 0, l: 0 };
  const ins = deviceInsets(device, landscape, false, system, nav);
  const b = HARDWARE[system][device].bezel;
  return { t: ins.t - b, r: ins.r - b, b: ins.b - b, l: ins.l - b };
}

/** Whether the device has Android's 3 buttons (an iPhone has gestures only). */
const threeButtons = (system: DeviceSystem, nav: NavMode) => system === 'android' && nav === 'buttons';
/** Whether they're on the right: a turned phone's (a tablet keeps them at the bottom). */
const buttonsOnSide = (device: DeviceId, landscape: boolean, system: DeviceSystem, nav: NavMode) => threeButtons(system, nav) && device === 'phone' && landscape;

/** Whether text on this CSS color should be dark (black) rather than light. `dark`: the mode, for a color it can't read. */
export function darkInkOn(color: string, dark: boolean): boolean {
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(color);
  if (!m) return !dark;
  const [r, g, b] = [m[1], m[2], m[3]].map(Number);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

/** The address a dev server gives each kind: `npx serve`, Vite, Expo's web. */
export const DEV_URLS = { html: 'localhost:3000', react: 'localhost:5173', native: 'localhost:8081' } as const;

export function DeviceFrame({
  device,
  system,
  nav,
  landscape,
  app,
  dims,
  scale,
  look,
  url,
  dark,
  boxRef,
  scalerRef,
  children,
}: {
  device: DeviceId;
  system: DeviceSystem;
  /** Android's navigation (an iPhone has gestures only) */
  nav: NavMode;
  landscape: boolean;
  /** a React Native app: it draws under the status bar and the home bar */
  app: boolean;
  /** the page's size (null: it fills the panel) */
  dims: { w: number; h: number } | null;
  scale: number;
  look: PageLook | null;
  url: string;
  /** the preview's dark mode: the device's own */
  dark: boolean;
  boxRef: RefObject<HTMLDivElement | null>;
  scalerRef: RefObject<HTMLDivElement | null>;
  /** the canvas */
  children: ReactNode;
}) {
  const phone = device === 'phone';
  const tablet = device === 'tablet';
  const desktop = device === 'desktop';
  const apple = system === 'apple';
  const handheld = (phone || tablet) && !!dims;
  const hw = HARDWARE[system][tablet ? 'tablet' : 'phone'];
  const ins = dims ? deviceInsets(device, landscape, app, system, nav) : deviceInsets('fill', false, false, system);
  const buttons = threeButtons(system, nav);
  const onSide = buttonsOnSide(device, landscape, system, nav);
  const outer = dims ? { w: dims.w + ins.l + ins.r, h: dims.h + ins.t + ins.b } : null;
  const bezel = handheld ? hw.bezel : 0;
  const top = look?.top || (dark ? '#12181b' : '#ffffff');
  const bottom = look?.bottom || top;
  const topInk = darkInkOn(top, dark) ? '#000' : '#fff';
  const bottomInk = darkInkOn(bottom, dark) ? '#000' : '#fff';
  const statusHeight = landscape ? hw.statusTurned : hw.status;
  // turned, a phone's camera is on the left: the status bar starts after it
  const cameraSide = phone && landscape ? hw.side : 0;
  // (the page's place on the screen: inside the bezel)
  const page = handheld ? { left: ins.l - bezel, top: ins.t - bezel, right: ins.r - bezel, bottom: ins.b - bezel } : { left: ins.l, top: ins.t, right: ins.r, bottom: ins.b };

  return (
    // (the same elements in every mode, so picking a device never reloads the canvas)
    <div ref={boxRef} data-device-box data-system={system} style={outer ? { width: outer.w * scale, height: outer.h * scale } : { width: '100%', height: '100%' }} className="relative shrink-0 transition-[width,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      <div
        ref={scalerRef}
        style={
          outer
            ? { width: outer.w, height: outer.h, transform: 'scale(' + scale + ')', transformOrigin: 'top left', borderRadius: handheld ? hw.glass + bezel : desktop ? (apple ? 10 : 8) : 0 }
            : { width: '100%', height: '100%' }
        }
        className={clsx(
          'absolute top-0 left-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
          // the hardware: a dark bezel with a lit edge
          handheld && 'bg-[#1b1b1e] shadow-[inset_0_0_0_1.5px_#4a4a50,inset_0_0_0_4px_#101012,0_30px_60px_-20px_rgb(0_0_0/0.45)]',
          desktop && 'shadow-[0_0_0_1px_rgb(0_0_0/0.18),0_30px_60px_-20px_rgb(0_0_0/0.4)]',
          desktop && (dark ? 'bg-[#2a2a2e]' : 'bg-[#e9e9ec]'),
        )}
      >
        {desktop && dims && <BrowserBar system={system} url={url} title={look?.title ?? ''} dark={dark} />}
        {/* the screen: the page, the bars over it or around it, the camera */}
        <div
          style={
            handheld
              ? { position: 'absolute', inset: bezel, borderRadius: hw.glass, background: app ? undefined : top }
              : { position: 'absolute', inset: 0, borderRadius: desktop ? (apple ? '0 0 9px 9px' : '0 0 7px 7px') : 0 }
          }
          className="overflow-hidden"
        >
          {handheld && !app && <div style={{ height: page.bottom, background: bottom }} className="absolute inset-x-0 bottom-0" />}
          {handheld && !app && <div style={{ width: page.right, background: bottom }} className="absolute inset-y-0 right-0" />}
          <div style={{ position: 'absolute', ...page }}>{children}</div>
          {/* (turned, a phone's round corners are beside the bar: it keeps clear of them) */}
          {handheld && <StatusBar system={system} tablet={tablet} height={statusHeight} left={cameraSide} right={onSide ? BUTTON_BAR : phone && landscape ? Math.round(hw.glass / 2) : 0} ink={topInk} />}
          {handheld && phone && <Camera system={system} landscape={landscape} />}
          {handheld && buttons && <ButtonBar side={onSide} ink={bottomInk} over={app} />}
          {handheld && !buttons && (
            <span
              aria-hidden="true"
              data-gesture-bar
              style={{
                background: bottomInk,
                bottom: apple ? (landscape ? 6 : 8) : 7,
                width: apple ? (tablet ? 180 : landscape ? 200 : 134) : tablet ? 140 : landscape ? 160 : 108,
                height: apple ? 5 : 4,
                marginLeft: cameraSide / 2,
              }}
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full opacity-80"
            />
          )}
        </div>
      </div>
    </div>
  );
}

/** An iPhone's Dynamic Island, or an Android phone's camera hole: at the top, or on the left once turned. */
function Camera({ system, landscape }: { system: DeviceSystem; landscape: boolean }) {
  if (system === 'apple')
    return (
      <span
        aria-hidden="true"
        data-camera
        className={clsx('pointer-events-none absolute rounded-full bg-black', landscape ? 'top-1/2 left-[7px] h-[122px] w-[35px] -translate-y-1/2' : 'top-[11px] left-1/2 h-[35px] w-[122px] -translate-x-1/2')}
      />
    );
  return (
    <span
      aria-hidden="true"
      data-camera
      className={clsx('pointer-events-none absolute size-[13px] rounded-full bg-black ring-2 ring-[#1b1b1e]/40', landscape ? 'top-1/2 left-[10px] -translate-y-1/2' : 'top-[10px] left-1/2 -translate-x-1/2')}
    />
  );
}

/**
 * Android's 3-button navigation: back, home and recents, at the bottom, or down the right side of
 * a turned phone (recents at the top). Over an app (`over`), with a see-through backing, as
 * Android draws it over an app that goes edge to edge.
 */
function ButtonBar({ side, ink, over }: { side: boolean; ink: string; over: boolean }) {
  return (
    <div
      aria-hidden="true"
      data-button-bar
      style={{ color: ink, background: over ? (ink === '#000' ? 'rgb(255 255 255 / 0.7)' : 'rgb(0 0 0 / 0.45)') : undefined, [side ? 'width' : 'height']: BUTTON_BAR }}
      className={clsx('pointer-events-none absolute flex items-center justify-center opacity-80', side ? 'inset-y-0 right-0 flex-col-reverse gap-14' : 'inset-x-0 bottom-0 gap-20')}
    >
      {/* back */}
      <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
        <path d="M2 8 13 1.5v13Z" />
      </svg>
      {/* home */}
      <span className="size-[15px] rounded-full border-2 border-current" />
      {/* recents */}
      <span className="size-[13px] rounded-[2px] border-2 border-current" />
    </div>
  );
}

/** The time, the signal, the Wi-Fi and the battery, as iOS or Android draws them. */
function StatusBar({ system, tablet, height, left, right, ink }: { system: DeviceSystem; tablet: boolean; height: number; left: number; right: number; ink: string }) {
  const apple = system === 'apple';
  const small = tablet || height < 30;
  return (
    <div
      aria-hidden="true"
      data-status-bar
      style={{ height, color: ink, left, right }}
      className={clsx(
        'pointer-events-none absolute top-0 flex items-center justify-between font-sans',
        apple ? 'font-semibold' : 'font-medium',
        small ? 'px-5 text-[12px]' : apple ? 'pr-7 pl-9 text-[16px]' : 'px-5 text-[14px]',
      )}
    >
      <span className="flex gap-1.5 tabular-nums">
        9:41{tablet && apple && <span>Tue 9 Jan</span>}
      </span>
      {apple ? (
        <span className="flex items-center gap-[5px]">
          <svg viewBox="0 0 18 12" className={small ? 'h-[9px]' : 'h-[11px]'} fill="currentColor">
            <rect x="0" y="8" width="3" height="4" rx="0.8" />
            <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
            <rect x="10" y="3" width="3" height="9" rx="0.8" />
            <rect x="15" y="0" width="3" height="12" rx="0.8" />
          </svg>
          <svg viewBox="0 0 16 12" className={small ? 'h-[9px]' : 'h-[11px]'} fill="currentColor">
            <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.3 10.3 0 0 0 8 .6 10.3 10.3 0 0 0 .8 3.5L2 4.8a8.5 8.5 0 0 1 6-2.4Z" />
            <path d="M8 5.9c1.4 0 2.6.5 3.6 1.4l1.2-1.3A7 7 0 0 0 8 4.1 7 7 0 0 0 3.2 6l1.2 1.3c1-.9 2.2-1.4 3.6-1.4Z" />
            <path d="M8 9.3c.5 0 1 .2 1.3.5L8 11.2 6.7 9.8c.3-.3.8-.5 1.3-.5Z" />
          </svg>
          <svg viewBox="0 0 27 13" className={small ? 'h-[10px]' : 'h-[12px]'}>
            <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity="0.4" />
            <rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" />
            <path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity="0.4" />
          </svg>
        </span>
      ) : (
        <span className="flex items-center gap-[6px]">
          {/* Wi-Fi: a filled fan */}
          <svg viewBox="0 0 16 12" className={small ? 'h-[9px]' : 'h-[11px]'} fill="currentColor">
            <path d="M8 12 0 2.6A12.4 12.4 0 0 1 8 0a12.4 12.4 0 0 1 8 2.6Z" />
          </svg>
          {/* signal: a filled wedge */}
          <svg viewBox="0 0 12 12" className={small ? 'h-[9px]' : 'h-[11px]'} fill="currentColor">
            <path d="M12 0v12H0Z" />
          </svg>
          {/* battery: upright */}
          <svg viewBox="0 0 8 13" className={small ? 'h-[10px]' : 'h-[12px]'} fill="currentColor">
            <rect x="2.5" y="0" width="3" height="1.5" rx="0.5" />
            <rect x="0" y="1.5" width="8" height="11.5" rx="1.5" />
          </svg>
        </span>
      )}
    </div>
  );
}

/** A browser window's top: its tab (the page's title) and the toolbar with the address, as a Mac or Windows draws it. */
function BrowserBar({ system, url, title, dark }: { system: DeviceSystem; url: string; title: string; dark: boolean }) {
  const apple = system === 'apple';
  // (each class written where it's used, in a className: Kbach finds them there)
  return (
    <div aria-hidden="true" data-browser-bar style={{ height: BROWSER_BAR }} className="pointer-events-none absolute inset-x-0 top-0 flex flex-col font-sans select-none">
      <div className={clsx('flex h-[38px] items-end gap-3', apple ? 'px-3' : 'pl-2')}>
        {/* a Mac's window buttons, on the left */}
        {apple && (
          <span className="mb-[13px] flex gap-2">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
          </span>
        )}
        <span className={clsx('flex h-[30px] w-60 min-w-0 items-center gap-2 rounded-t-lg px-3 text-[12px]', dark ? 'bg-[#3a3a3f] text-[#ececec]' : 'bg-white text-[#1f1f1f]')}>
          <span className="size-3.5 shrink-0 rounded-[3px] bg-gold" />
          <span className="min-w-0 truncate">{title || url}</span>
          <span className={clsx('ml-auto text-[13px]', dark ? 'text-[#a0a0a6]' : 'text-[#6b6b70]')}>×</span>
        </span>
        {/* Windows's: minimize, maximize and close, on the right */}
        {!apple && (
          <span className={clsx('ml-auto flex h-full items-center self-start text-[12px]', dark ? 'text-[#ececec]' : 'text-[#1f1f1f]')}>
            <span className="grid h-full w-[46px] place-items-center">
              <span className="h-px w-2.5 bg-current" />
            </span>
            <span className="grid h-full w-[46px] place-items-center">
              <span className="size-2.5 border border-current" />
            </span>
            <span className="grid h-full w-[46px] place-items-center text-[15px] leading-none">✕</span>
          </span>
        )}
      </div>
      <div className={clsx('flex h-[36px] items-center gap-3 px-3', dark ? 'bg-[#3a3a3f] text-[#ececec]' : 'bg-white text-[#1f1f1f]')}>
        <ArrowLeftIcon className={clsx('text-[14px]', dark ? 'text-[#a0a0a6]' : 'text-[#6b6b70]')} />
        <ArrowRightIcon className={clsx('text-[14px] opacity-50', dark ? 'text-[#a0a0a6]' : 'text-[#6b6b70]')} />
        <ReloadIcon className={clsx('text-[13px]', dark ? 'text-[#a0a0a6]' : 'text-[#6b6b70]')} />
        <span className={clsx('flex h-[26px] min-w-0 flex-1 items-center rounded-full px-3.5 text-[13px]', dark ? 'bg-[#2a2a2e]' : 'bg-[#f0f0f3]')}>
          <span className="truncate">{url}</span>
        </span>
      </div>
    </div>
  );
}
