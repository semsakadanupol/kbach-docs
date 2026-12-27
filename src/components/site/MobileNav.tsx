'use client';

import { useEffect, useRef, useState, type RefObject, type TouchEvent } from 'react';
import { clsx } from '@kbach/react';
import { Sidebar } from '../Sidebar';
import { SiteLink } from '../SiteLink';
import { CloseIcon } from '../icons';
import { Brand } from './Header';
import { PLACES, type Place } from './places';
import { playIcons } from '../../lib/iconMotion';
import { VersionMenu } from '../VersionMenu';
import { useScrollLock } from '../../lib/scrollLock';

/**
 * The phone menu: slides in from the left, and a finger can drag it back out (useSwipeToClose).
 * Docs, Icons and Playground first, as on the wide header; in the docs, the docs' pages under them.
 */
export function MobileNav({ open, current, at, onClose }: { open: boolean; current: string; at: Place; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const swipe = useSwipeToClose(panel, onClose);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  useScrollLock(open);
  // the parts' icons play as the menu slides in
  useEffect(() => {
    const places = open && panel.current?.querySelector('nav[aria-label="Site"]');
    if (places) playIcons(places, 250);
  }, [open]);

  return (
    // (hidden only once it has slid out: visibility waits for its transition's end)
    <div className={clsx('fixed inset-0 z-40 transition-[visibility] duration-300 motion-reduce:transition-none lg:hidden', open ? 'visible' : 'invisible pointer-events-none')} aria-hidden={!open}>
      <div
        className={clsx('absolute inset-0 bg-scrim/50 backdrop-blur-sm transition-opacity duration-200 motion-reduce:transition-none', open ? 'opacity-100' : 'opacity-0')}
        style={swipe.backdropStyle}
        onClick={onClose}
      />
      <div
        ref={panel}
        {...swipe.handlers}
        style={swipe.panelStyle}
        className={clsx(
          // touch-pan-y: the page list still scrolls up and down; a sideways drag is the swipe's
          'absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] touch-pan-y flex-col border-r border-line bg-page shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
          <Brand onClick={onClose} />
          <button type="button" onClick={onClose} aria-label="Close navigation" className="grid size-9 pointer-coarse:size-11 place-items-center rounded-lg text-xl text-muted hover:bg-raised hover:text-ink active:bg-raised active:text-ink">
            <CloseIcon />
          </button>
        </div>
        {at === 'docs' ? (
          <>
            {/* the site's three parts stay on top while the page list scrolls (from sm they're on the bar) */}
            <nav aria-label="Site" className="grid shrink-0 grid-cols-3 gap-1 border-b border-line p-2 sm:hidden">
              {PLACES.map((p) => (
                <SiteLink
                  key={p.id}
                  href={p.href}
                  onClick={onClose}
                  aria-current={p.id === at ? 'page' : undefined}
                  className={clsx(
                    'flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-gold',
                    p.id === at ? 'bg-gold/12 text-accent' : 'text-muted hover:bg-raised hover:text-ink active:bg-raised active:text-ink',
                  )}
                >
                  <p.icon className="text-lg" />
                  {p.label}
                </SiteLink>
              ))}
            </nav>
            <div className="shrink-0 border-b border-line px-3 py-1">
              <VersionMenu slug={current} wide />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <Sidebar current={current} onPick={onClose} />
            </div>
          </>
        ) : (
          // no page list here, so each part has a line of its own, and says what it's for
          <nav aria-label="Site" className="min-h-0 flex-1 space-y-1 overflow-y-auto p-3">
            {PLACES.map((p) => (
              <SiteLink
                key={p.id}
                href={p.href}
                onClick={onClose}
                aria-current={p.id === at ? 'page' : undefined}
                className={clsx(
                  'flex items-center gap-3 rounded-xl p-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-gold',
                  p.id === at ? 'bg-gold/12' : 'hover:bg-raised active:bg-raised',
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#f5ead2] text-lg text-bronze shadow-sm ring-1 ring-gold/25 dark:bg-logo dark:text-gold">
                  <p.icon />
                </span>
                <span className="min-w-0">
                  <span data-label="" className={clsx('block text-base font-semibold', p.id === at ? 'text-accent' : 'text-ink')}>
                    {p.label}
                  </span>
                  <span className="block text-[13px] leading-5 text-muted">{p.note}</span>
                </span>
              </SiteLink>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

/**
 * Drag the open menu to the left to close it. The panel follows the finger; let go past a third
 * of its width (or with a quick flick) and it closes, else it springs back. A gesture that starts
 * up or down is left to the browser, so the page list scrolls as usual.
 */
export function useSwipeToClose(panel: RefObject<HTMLDivElement | null>, onClose: () => void) {
  const start = useRef<{ x: number; y: number; time: number; width: number; axis?: 'x' | 'y' } | null>(null);
  // while a finger drags the panel: how far it has moved (0 or less), and the panel's width
  const [drag, setDrag] = useState<{ offset: number; width: number } | null>(null);

  const handlers = {
    onTouchStart(e: TouchEvent) {
      const p = e.touches[0];
      start.current = { x: p.clientX, y: p.clientY, time: e.timeStamp, width: panel.current?.offsetWidth ?? 320 };
    },
    onTouchMove(e: TouchEvent) {
      const s = start.current;
      if (!s) return;
      const p = e.touches[0];
      const dx = p.clientX - s.x;
      const dy = p.clientY - s.y;
      // decide once the finger has moved a little: sideways is ours, up or down is a scroll
      if (!s.axis && Math.hypot(dx, dy) > 8) s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.axis === 'x') setDrag({ offset: Math.min(0, dx), width: s.width });
    },
    onTouchEnd(e: TouchEvent) {
      const s = start.current;
      start.current = null;
      if (!drag || !s) return;
      const speed = drag.offset / Math.max(1, e.timeStamp - s.time); // px per ms, negative to the left
      setDrag(null);
      if (drag.offset < -drag.width / 3 || speed < -0.5) onClose();
    },
    onTouchCancel() {
      start.current = null;
      setDrag(null);
    },
  };

  // while dragging: no transition (the panel sticks to the finger), the backdrop fading with it
  const panelStyle = drag && { transform: `translateX(${drag.offset}px)`, transition: 'none' };
  const backdropStyle = drag && { opacity: Math.max(0, 1 + drag.offset / drag.width), transition: 'none' };
  return { handlers, panelStyle: panelStyle || undefined, backdropStyle: backdropStyle || undefined };
}
