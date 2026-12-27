'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { clsx } from '@kbach/react';
import { expandClasses } from '../reference/expand';

/** How long an exit stays gone before its card is back, in ms. */
const GONE_FOR = 500;

/**
 * One animation: a button with a small card that plays the real `animate-*` class. The button stays
 * still while the card moves, so an animation can't move out from under the pointer and stop itself.
 * A mouse plays it by pointing; a click or a tap plays it again from the start. What repeats goes on
 * until the pointer leaves, or a second tap, and then ends its round.
 */
function Tile({ name }: { name: string }) {
  /** 0: still. Each play is a new number, and so a new element, which starts the animation again. */
  const [round, setRound] = useState(0);
  const rounds = useRef(0);
  const stopping = useRef(false);
  const back = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(back.current), []);

  const play = () => {
    clearTimeout(back.current);
    stopping.current = false;
    setRound(++rounds.current);
  };
  const isLoop = (el: Element | null) => !!el && getComputedStyle(el).animationIterationCount === 'infinite';
  const card = useRef<HTMLSpanElement>(null);
  const slides = name.startsWith('slide-');

  return (
    <button
      type="button"
      data-animation={name}
      // (whole, so scripts/inline-css.mjs keeps its CSS on the page; postcss.config.mjs makes it)
      data-plays={'animate-' + name}
      aria-label={'Play ' + name}
      onPointerEnter={(e: PointerEvent) => {
        if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (round === 0) play();
        else stopping.current = false;
      }}
      onPointerLeave={(e: PointerEvent) => {
        if (e.pointerType === 'mouse') stopping.current = true;
      }}
      onClick={(e) => {
        // a mouse's click plays it again; a tap or a key stops one that repeats
        const mouse = (e.nativeEvent as globalThis.PointerEvent).pointerType === 'mouse';
        if (!mouse && round > 0 && isLoop(card.current)) stopping.current = true;
        else play();
      }}
      className="group/tile flex min-w-0 flex-col items-center rounded-xl border border-line bg-card pb-2.5 text-center transition-colors hover:border-gold/60 focus-visible:outline-2 focus-visible:outline-gold active:border-gold/60"
    >
      <span className="grid h-24 w-full place-items-center overflow-hidden rounded-t-xl">
        {/* a slide comes from outside a box of its own size */}
        <span className={clsx('block', slides && 'overflow-hidden rounded-lg bg-raised')}>
          <span
            key={round}
            ref={card}
            onAnimationIteration={() => stopping.current && setRound(0)}
            onAnimationEnd={() => {
              if (name.includes('-out')) back.current = setTimeout(() => setRound(0), GONE_FOR);
              else setRound(0);
            }}
            className={clsx('grid h-12 w-18 content-center gap-1.5 rounded-lg bg-accent px-3', round > 0 && 'animate-' + name)}
          >
            <span className="block h-1.5 w-6 rounded-full bg-accent-ink" />
            <span className="block h-1.5 rounded-full bg-accent-ink/50" />
          </span>
        </span>
      </span>
      <span className="px-1 font-mono text-xs text-muted transition-colors group-hover/tile:text-ink">{name}</span>
    </button>
  );
}

/** "::animations fade-in{,-up,-down}": each animation as a tile that plays it. */
export function Animations({ args }: { args: string }) {
  return (
    <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {expandClasses(args).map((name) => (
        <Tile key={name} name={name} />
      ))}
    </div>
  );
}
