import { Icon } from '@kbach/icons/react';
import { CountDown } from './CountDown';

/** The name as big as the screen allows, the year only outlined, and the time left. */
export function Hero() {
  return (
    <section className="relative mx-auto max-w-7xl px-5 pt-10 pb-20">
      <p className="label animate-fade-in text-dim">Design · Code · The space between</p>
      <h1 className="mt-4 font-display text-[clamp(5rem,19vw,17rem)] leading-[0.82] tracking-tight uppercase *:block *:animate-fade-in-up">
        <span>Lumen</span>
        <span className="text-transparent text-stroke-2 text-stroke-ink animate-delay-150 sm:text-stroke-3">
          Twenty&nbsp;27
        </span>
      </h1>
      <TicketBadge />
      <div className="mt-10 flex flex-col gap-8 md:(flex-row items-end justify-between)">
        <p className="max-w-md animate-fade-in-up text-xl leading-snug text-pretty animate-delay-300">
          Three days by the river with the people who draw the web and the people who build it.
          Talks, workshops and long lunches.
        </p>
        <CountDown to="2027-05-14T09:00:00+01:00" />
      </div>
    </section>
  );
}

/**
 * The turning badge: its words run round a circle (an SVG textPath). overflow-hidden keeps the
 * turning square in the circle: its corners would reach past the screen's edge.
 */
function TicketBadge() {
  return (
    <a
      href="#tickets"
      aria-label="Tickets on sale"
      className="absolute top-16 right-5 hidden size-36 place-items-center overflow-hidden rounded-full bg-volt text-black transition hover:scale-110 md:grid lg:top-24 lg:right-12 lg:size-44"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-spin-slow">
        <defs>
          <path id="ring" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" />
        </defs>
        <text className="fill-current font-mono text-[9px] font-semibold uppercase">
          <textPath href="#ring" textLength="236" lengthAdjust="spacing">
            Tickets on sale · Early bird ·
          </textPath>
        </text>
      </svg>
      <Icon name="arrow-down-right" className="size-8" />
    </a>
  );
}
