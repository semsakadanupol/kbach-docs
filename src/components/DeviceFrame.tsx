'use client';

import type { ReactNode, RefObject } from 'react';
import { clsx } from 'kbach-react';
import { BROWSER_BAR, BUTTON_BAR, buttonsOnSide, cornerRadius, deviceInsets, threeButtons, type DeviceId, type DeviceSystem, type NavMode, type Screen } from '../playground/devices';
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
// camera, turned), as a browser puts it: each bar takes the color along the page's edge next to it
// (the canvas reports them: canvas-runtime.js, page). A React Native app draws under them, as an app does, so
// they lie over it; so does a web page that asks for the whole screen (viewport-fit=cover), as one
// added to the home screen does.
//
// The models, their sizes and what their bars cover are in playground/devices.ts. An iPhone Duo has
// no bar at the top: its clock and camera are in a column on the right, until it's turned. An open
// foldable's hinge shows on the frame.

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

/** What the canvas says about the page: its title, the color along each of its edges, and near the top on the right (`side`); at the very top, where the clock and the status bar's icons are. */
export interface PageLook {
  title: string;
  top: string;
  bottom: string;
  left: string;
  right: string;
  side: string;
  clock: string;
  icons: string;
}

/** Whether text on this CSS color should be dark (black) rather than light. `dark`: the mode, for a color it can't read. */
export function darkInkOn(color: string, dark: boolean): boolean {
  const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(color);
  if (!m) return !dark;
  const [r, g, b] = [m[1], m[2], m[3]].map(Number);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

/** The address a dev server gives each kind: `npx serve`, Vite. (An app has no desktop window.) */
export const DEV_URLS = { html: 'localhost:3000', react: 'localhost:5173' } as const;

export function DeviceFrame({
  device,
  screen,
  system,
  nav,
  turned,
  under,
  bare,
  dims,
  scale,
  fitted,
  look,
  url,
  dark,
  boxRef,
  scalerRef,
  handles,
  children,
}: {
  device: DeviceId;
  screen: Screen;
  system: DeviceSystem;
  /** Android's navigation (an iPhone has gestures only) */
  nav: NavMode;
  /** Rotate: on its side */
  turned: boolean;
  /** it draws under the status bar and the home bar: a React Native app, or a web page with viewport-fit=cover */
  under: boolean;
  /** the page alone, no device around it: Inspect on a small screen */
  bare: boolean;
  /** the page's size */
  dims: { w: number; h: number };
  scale: number;
  look: PageLook | null;
  url: string;
  /** the preview's dark mode: the device's own */
  dark: boolean;
  /** the panel is measured, so `scale` is right: until then the device isn't shown */
  fitted: boolean;
  boxRef: RefObject<HTMLDivElement | null>;
  scalerRef: RefObject<HTMLDivElement | null>;
  /** over the frame's edges, at their drawn size: what resizes a desktop's window */
  handles?: ReactNode;
  /** the canvas */
  children: ReactNode;
}) {
  const phone = !bare && device === 'phone';
  const tablet = !bare && device === 'tablet';
  const desktop = !bare && device === 'desktop';
  const apple = system === 'apple';
  const hw = phone || tablet ? screen.hardware : null;
  const handheld = !!hw;
  const ins = bare ? { t: 0, r: 0, b: 0, l: 0 } : deviceInsets(device, screen, turned, under, system, nav);
  const buttons = threeButtons(system, nav);
  const onSide = !!hw && buttonsOnSide(hw, turned, system, nav);
  const outer = { w: dims.w + ins.l + ins.r, h: dims.h + ins.t + ins.b };
  const bezel = hw ? hw.bezel : 0;
  const top = look?.top || (dark ? '#12181b' : '#ffffff');
  const bottom = look?.bottom || top;
  // over the page, each end by what's under it: an open drawer can be white with the rest darkened
  const clockInk = darkInkOn((under && look?.clock) || top, dark) ? '#000' : '#fff';
  const iconsInk = darkInkOn((under && look?.icons) || top, dark) ? '#000' : '#fff';
  const right = look?.right || top;
  // an iPhone Duo's column is on the right: over an app, whose color there can be another than its middle's
  const railInk = darkInkOn((under && look?.side) || right, dark) ? '#000' : '#fff';
  const barInk = darkInkOn(onSide ? right : bottom, dark) ? '#000' : '#fff';
  // turned, a phone's camera is on the left: the status bar starts after it
  const cameraSide = hw && turned ? hw.side : 0;
  // (the page's place on the screen: inside the bezel)
  const page = handheld ? { left: ins.l - bezel, top: ins.t - bezel, right: ins.r - bezel, bottom: ins.b - bezel } : { left: ins.l, top: ins.t, right: ins.r, bottom: ins.b };

  return (
    // (the same elements in every mode, so picking a device never reloads the canvas)
    <div ref={boxRef} data-device-box data-system={system} style={{ width: outer.w * scale, height: outer.h * scale, visibility: fitted ? undefined : 'hidden' }} className={clsx('relative shrink-0', !bare && 'transition-[width,height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]')}>
      <div
        ref={scalerRef}
        style={{ width: outer.w, height: outer.h, transform: 'scale(' + scale + ')', transformOrigin: 'top left', borderRadius: hw ? cornerRadius(hw, turned, bezel) : bare ? 0 : apple ? 10 : 8 }}
        className={clsx(
          'absolute top-0 left-0 will-change-transform',
          !bare && 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          // the hardware: a dark bezel with a lit edge
          handheld && 'bg-[#1b1b1e] shadow-[inset_0_0_0_1.5px_#4a4a50,inset_0_0_0_4px_#101012,0_30px_60px_-20px_rgb(0_0_0/0.45)]',
          desktop && 'shadow-[0_0_0_1px_rgb(0_0_0/0.18),0_30px_60px_-20px_rgb(0_0_0/0.4)]',
          desktop && (dark ? 'bg-[#2a2a2e]' : 'bg-[#e9e9ec]'),
        )}
      >
        {desktop && <BrowserBar system={system} url={url} title={look?.title ?? ''} dark={dark} scale={scale} />}
        {/* the screen: the page, the bars over it or around it, the camera */}
        <div
          style={
            hw
              ? { position: 'absolute', inset: bezel, borderRadius: cornerRadius(hw, turned), background: under ? undefined : top }
              : { position: 'absolute', inset: 0, borderRadius: bare ? 0 : apple ? '0 0 9px 9px' : '0 0 7px 7px' }
          }
          data-screen
          className="overflow-hidden transition-colors duration-100"
        >
          {/* (over the top's color: the sides from the page's top down, then the bottom across) */}
          {handheld && !under && <div data-edge="left" style={{ width: page.left, top: page.top, background: look?.left || top }} className={clsx('absolute bottom-0 left-0 transition-colors duration-100')} />}
          {handheld && !under && <div data-edge="right" style={{ width: page.right, top: page.top, background: right }} className={clsx('absolute right-0 bottom-0 transition-colors duration-100')} />}
          {handheld && !under && <div data-edge="bottom" style={{ height: page.bottom, background: bottom }} className={clsx('absolute inset-x-0 bottom-0 transition-colors duration-100')} />}
          <div style={{ position: 'absolute', ...page }}>{children}</div>
          {/* (turned, a phone's round corners are beside the bar: it keeps clear of them) */}
          {hw &&
            (hw.rail && !turned ? (
              <StatusRail width={hw.rail} ink={railInk} />
            ) : (
              <StatusBar system={system} small={hw.big && !hw.rail} date={tablet} height={turned ? hw.statusTurned : hw.status} left={cameraSide} right={onSide ? BUTTON_BAR : phone && turned && !hw.big ? Math.round(hw.glass[1] / 2) : 0} clockInk={clockInk} ink={iconsInk} />
            ))}
          {hw && hw.camera !== null && (hw.rail ? <RailCamera width={hw.rail} turned={turned} /> : <Camera system={system} turned={turned} at={hw.camera} />)}
          {handheld && buttons && <ButtonBar side={onSide} ink={barInk} over={under} />}
          {handheld && !buttons && (
            <span
              aria-hidden="true"
              data-gesture-bar
              style={{
                background: barInk,
                bottom: apple ? (turned ? 6 : 8) : 7,
                width: apple ? (hw?.big ? 180 : turned ? 200 : 134) : hw?.big ? 140 : turned ? 160 : 108,
                height: apple ? 5 : 4,
                marginLeft: cameraSide / 2,
              }}
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full opacity-80"
            />
          )}
        </div>
        {/* an open foldable: its hinge, where the frame bends */}
        {hw?.hinge && (
          <>
            <span aria-hidden="true" data-hinge className={clsx('pointer-events-none absolute bg-black/70', turned ? 'top-1/2 left-0 h-7 w-[5px] -translate-y-1/2 rounded-r-sm' : 'top-0 left-1/2 h-[5px] w-7 -translate-x-1/2 rounded-b-sm')} />
            <span aria-hidden="true" className={clsx('pointer-events-none absolute bg-black/70', turned ? 'top-1/2 right-0 h-7 w-[5px] -translate-y-1/2 rounded-l-sm' : 'bottom-0 left-1/2 h-[5px] w-7 -translate-x-1/2 rounded-t-sm')} />
          </>
        )}
      </div>
      {handles}
    </div>
  );
}

/** An iPhone's Dynamic Island, or an Android phone's camera hole: at the top (`at`: 0 left, 1 right), or on the left once turned. */
function Camera({ system, turned, at }: { system: DeviceSystem; turned: boolean; at: number }) {
  const place = turned ? { top: (1 - at) * 100 + '%' } : { left: at * 100 + '%' };
  if (system === 'apple')
    return (
      <span
        aria-hidden="true"
        data-camera
        style={place}
        className={clsx('pointer-events-none absolute rounded-full bg-black', turned ? 'left-[11px] h-[122px] w-[35px] -translate-y-1/2' : 'top-[11px] h-[35px] w-[122px] -translate-x-1/2')}
      />
    );
  return (
    <span
      aria-hidden="true"
      data-camera
      style={place}
      className={clsx('pointer-events-none absolute size-[13px] rounded-full bg-black ring-2 ring-[#1b1b1e]/40', turned ? 'left-[10px] -translate-y-1/2' : 'top-[10px] -translate-x-1/2')}
    />
  );
}

/**
 * A closed iPhone Duo's camera: a pill in the middle of its right column, `DOWN` from the top.
 * Turned, that column is along the top and the phone's top is on the left, so the same pill lies
 * `DOWN` from the left: it's part of the phone, and never moves on it.
 */
function RailCamera({ width, turned }: { width: number; turned: boolean }) {
  const DOWN = 96;
  const [long, wide] = [84, 35];
  const across = (width - wide) / 2;
  return (
    <span
      aria-hidden="true"
      data-camera
      style={turned ? { left: DOWN, top: across, width: long, height: wide } : { top: DOWN, right: across, width: wide, height: long }}
      className="pointer-events-none absolute rounded-full bg-black"
    />
  );
}

/** An iPhone Duo's column on the right: the clock, and the icons under it, above the camera. */
function StatusRail({ width, ink }: { width: number; ink: string }) {
  return (
    <div aria-hidden="true" data-status-bar data-status-rail style={{ width, color: ink }} className="pointer-events-none absolute top-0 right-0 flex flex-col items-center gap-2.5 pt-7 font-sans text-[16px] font-semibold">
      <span className="tabular-nums">9:41</span>
      <AppleIcons small />
    </div>
  );
}

/**
 * Android's 3-button navigation: back, home and recents, at the bottom, or down the right side of
 * a turned phone (recents at the top). Over an app (`over`), with a see-through backing, as
 * Android draws it over an app that goes edge to edge. A click on it is the system's: it never
 * reaches the app under it.
 */
function ButtonBar({ side, ink, over }: { side: boolean; ink: string; over: boolean }) {
  return (
    <div
      aria-hidden="true"
      data-button-bar
      style={{ color: ink, background: over ? (ink === '#000' ? 'rgb(255 255 255 / 0.7)' : 'rgb(0 0 0 / 0.45)') : undefined, [side ? 'width' : 'height']: BUTTON_BAR }}
      className={clsx('absolute flex cursor-default items-center justify-center opacity-80 select-none', side ? 'inset-y-0 right-0 flex-col-reverse gap-14' : 'inset-x-0 bottom-0 gap-20')}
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
function StatusBar({ system, small: smaller, date, height, left, right, clockInk, ink }: { system: DeviceSystem; small: boolean; date: boolean; height: number; left: number; right: number; clockInk: string; ink: string }) {
  const apple = system === 'apple';
  const small = smaller || height < 30;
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
      <span data-clock style={{ color: clockInk }} className="flex gap-1.5 tabular-nums">
        9:41{date && apple && <span>Tue 9 Jan</span>}
      </span>
      {apple ? (
        <AppleIcons small={small} />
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

/** iOS's signal, Wi-Fi and battery. */
function AppleIcons({ small }: { small: boolean }) {
  return (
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
  );
}

/** A browser window's top: its tab (the page's title) and the toolbar with the address, as a Mac or Windows draws it. */
function BrowserBar({ system, url, title, dark, scale }: { system: DeviceSystem; url: string; title: string; dark: boolean; scale: number }) {
  const apple = system === 'apple';
  // (each class written where it's used, in a className: Kbach finds them there)
  return (
    <div aria-hidden="true" data-browser-bar style={{ height: BROWSER_BAR }} className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col font-sans select-none">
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
      {/* one screen pixel over the page's top: scaled down, a browser rounds a scrolled page and its
          sticky header apart, and a line of the page would show above the header */}
      {scale < 1 && <span data-bar-edge style={{ top: BROWSER_BAR - 1 / scale, height: 2 / scale }} className={clsx('absolute inset-x-0', dark ? 'bg-[#3a3a3f]' : 'bg-white')} />}
    </div>
  );
}
