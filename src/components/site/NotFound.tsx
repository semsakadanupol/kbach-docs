'use client';

import { useState, type ComponentType } from 'react';
import { clsx } from '@kbach/react';
import { SiteLink } from '../SiteLink';
import { PlayIcon, SearchIcon } from '../icons';
import { SECTION_INFO } from '../sections';
import { Footer } from './Footer';
import { usePageInfo } from './SiteData';
import { useOpenSearch } from './Shell';

/** The pages most people come for, offered on the 404 page. */
const POPULAR = ['installation', 'utility-classes', 'colors', 'dark-mode', 'configuration', 'troubleshooting'];

/**
 * The site's 404 page (app/not-found.tsx): 404.html, for every address that has no page. It's
 * inside the root layout, which brings <html>, the header, menu and search (2026-12-01: before it
 * was app/global-not-found.tsx, with its own <html>, under the experimental globalNotFound; in
 * `next dev` that page reloaded itself without end, "HMR hash mismatch", on every unknown address).
 */
export function NotFoundPage() {
  return (
    // a page of its own under the header, no docs sidebar (2026-12-01, the user: "why 404 show
    // with sidebar?"): someone who's lost gets the robot, search and a few pages, centered.
    // The same main#content as every page (the skip link), and the soft gold light behind the title.
    <main id="content" className="relative isolate mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 -top-16 -z-10 h-[24rem] bg-[radial-gradient(45%_80%_at_50%_0%,rgb(199_162_93/0.14),transparent)]" aria-hidden="true" />
      <article className="mx-auto max-w-3xl">
        <NotFound />
        <Footer />
      </article>
    </main>
  );
}

/** Where the 0 sits in the robot's hands, below its place in "404" (the jump's height is 62px). */
const ZERO_DROP = 66;

/**
 * The 404 scene (2026-12-01, the user: "bring it to live like cartoon animation of 404 try to fix
 * the page"): "4", a dashed place where the 0 belongs, "4", and a small robot holding the gold 0
 * over its head. It jumps to push the 0 back in, nearly makes it, wobbles at the top and drops
 * back down (a sweat drop flies off, its shadow shrinks while it's in the air). A click helps: the
 * 0 slides home and stays there, and the robot keeps celebrating, hopping for joy while stars pop
 * (2026-12-06, the user: "make it keep celebrating", not drop the 0 and start over). The motion is
 * Kbach's own classes (motion-safe:animate-nf-…, keyframes in kbach.config.js); with less motion
 * asked for, it's a still picture, and the click still puts the 0 back.
 */
function RobotScene() {
  // once it's in, it stays in
  const [fixed, setFixed] = useState(false);
  // (each part turns and scales around its own middle)
  const own = { transformBox: 'fill-box', transformOrigin: 'center' } as const;

  return (
    <button
      type="button"
      onClick={() => setFixed(true)}
      aria-label="Help the robot put the 0 back"
      aria-pressed={fixed}
      title={fixed ? 'The 0 is back' : 'Help the robot'}
      className={clsx('group mx-auto block w-full max-w-sm rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold', fixed ? 'cursor-default' : 'cursor-pointer')}
    >
      <svg viewBox="0 0 400 290" aria-hidden="true" className="w-full overflow-visible font-display font-semibold">
        {/* 4 · the place for the 0 · 4 */}
        <text x="95" y="130" textAnchor="middle" fontSize="130" className="fill-ink">
          4
        </text>
        <text
          x="200"
          y="130"
          textAnchor="middle"
          fontSize="130"
          strokeWidth="2"
          strokeDasharray="7 6"
          className={clsx('fill-none stroke-faint transition-opacity duration-300', fixed ? 'opacity-0' : 'opacity-50 motion-safe:animate-nf-slot')}
        >
          0
        </text>
        <text x="305" y="130" textAnchor="middle" fontSize="130" className="fill-ink">
          4
        </text>

        {/* stars, when it's in */}
        {fixed &&
          [
            [140, 40, 0],
            [262, 30, 120],
            [258, 112, 240],
            [138, 108, 360],
          ].map(([x, y, delay]) => (
            <path
              key={x + '-' + y}
              d={`M${x} ${y - 9}l2.6 6.4 6.4 2.6-6.4 2.6-2.6 6.4-2.6-6.4-6.4-2.6 6.4-2.6z`}
              style={{ ...own, animationDelay: delay + 'ms' }}
              className="fill-ember opacity-0 motion-safe:animate-nf-pop motion-reduce:opacity-100"
            />
          ))}

        {/* the ground, and the robot's shadow on it */}
        <line x1="60" y1="276" x2="340" y2="276" strokeWidth="2" strokeLinecap="round" className="stroke-line" />
        <ellipse cx="200" cy="278" rx="30" ry="4" style={own} className={clsx('fill-ink opacity-35', fixed ? 'motion-safe:animate-nf-hop-shadow' : 'motion-safe:animate-nf-shadow')} />

        {/* the gold 0: in the robot's hands, jumping with it; clicked, home in "404" */}
        <g style={own} className={clsx('transition-transform duration-500 ease-out', fixed ? '-translate-y-[66px]' : 'motion-safe:animate-nf-jump')}>
          <text x="200" y={130 + ZERO_DROP} textAnchor="middle" fontSize="130" className="fill-accent">
            0
          </text>
        </g>

        {/* the robot */}
        <g style={own} className={fixed ? 'motion-safe:animate-nf-hop' : 'motion-safe:animate-nf-jump'}>
          {/* arms up, holding the 0 (put down once it's in) */}
          <g strokeWidth="4" strokeLinecap="round" className="fill-none stroke-ink">
            {fixed ? (
              <>
                <path d="M186 238 q-14 -6 -18 -20" />
                <path d="M214 238 q14 -6 18 -20" />
              </>
            ) : (
              <>
                <path d="M186 236 q-12 -14 -9 -38" />
                <path d="M214 236 q12 -14 9 -38" />
              </>
            )}
          </g>
          {/* head and its antenna */}
          <line x1="200" y1="206" x2="200" y2="199" strokeWidth="3" strokeLinecap="round" className="stroke-ink" />
          <circle cx="200" cy="197" r="3.5" className="fill-ember" />
          <rect x="182" y="206" width="36" height="26" rx="9" strokeWidth="3" className="fill-raised stroke-ink" />
          <g style={own} className="motion-safe:animate-nf-blink">
            <circle cx="193" cy="218" r="3" className="fill-ink" />
            <circle cx="207" cy="218" r="3" className="fill-ink" />
          </g>
          {/* a smile when the 0 is in, a straining line while it isn't */}
          <path d={fixed ? 'M194 225 q6 5 12 0' : 'M195 226 h10'} strokeWidth="2.5" strokeLinecap="round" className="fill-none stroke-ink" />
          {/* body, legs */}
          <rect x="186" y="234" width="28" height="26" rx="7" strokeWidth="3" className="fill-card stroke-ink" />
          <circle cx="200" cy="247" r="4" className="fill-gold" />
          <path d="M194 260 v12 M206 260 v12" strokeWidth="4" strokeLinecap="round" className="stroke-ink" />
          <path d="M189 273 h9 M202 273 h9" strokeWidth="4" strokeLinecap="round" className="stroke-ink" />
          {/* the sweat drop */}
          {!fixed && <path d="M224 206 q4 6 0 9 q-4 -3 0 -9z" style={own} className="fill-sky-5 opacity-0 motion-safe:animate-nf-sweat" />}
        </g>
      </svg>
      <span className={clsx('mt-1 block text-xs transition-colors', fixed ? 'font-semibold text-accent' : 'text-faint group-hover:text-accent')}>{fixed ? 'Fixed! Thanks for the help.' : 'Click to help the robot'}</span>
    </button>
  );
}

function NotFound() {
  const openSearch = useOpenSearch();
  return (
    <div className="py-10 text-center sm:py-14">
      <RobotScene />
      <h1 className="mt-4 font-display text-4xl font-semibold text-ink">Page not found</h1>
      <p className="mt-3 text-muted">That page doesn’t exist, or it moved. Our robot is trying to put the 0 back.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={openSearch}
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:opacity-90"
        >
          <SearchIcon /> Search the docs
        </button>
        <SiteLink
          href="/"
          className="inline-flex items-center rounded-lg border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:border-gold/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:border-gold/60"
        >
          Go to the home page
        </SiteLink>
      </div>
      {/* A few places to go, as one light row of chips under the buttons (2026-12-01, the user:
          "remove or improve the layout and design the Popular pages": six big cards with arrows
          outweighed the page). Each with its section's sidebar icon; the playground last. */}
      <nav aria-label="Pages to try" className="mx-auto mt-12 max-w-2xl">
        <p className="text-sm text-faint">Or jump to</p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2">
          {POPULAR.map((slug) => (
            <PopularPage key={slug} slug={slug} />
          ))}
          <li>
            <Chip href="/playground" icon={PlayIcon} label="Playground" />
          </li>
        </ul>
      </nav>
    </div>
  );
}

function PopularPage({ slug }: { slug: string }) {
  const p = usePageInfo(slug);
  if (!p) return null;
  return (
    <li>
      <Chip href={'/' + p.slug} icon={SECTION_INFO[p.section]?.icon} label={p.nav} />
    </li>
  );
}

function Chip({ href, icon: Icon, label }: { href: string; icon?: ComponentType<{ className?: string }>; label: string }) {
  return (
    <SiteLink
      href={href}
      className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-card/70 px-3.5 py-1.5 text-sm font-medium text-ink shadow-xs transition hover:-translate-y-0.5 hover:border-gold/60 hover:text-accent hover:shadow-md hover:shadow-gold/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:border-gold/60 active:text-accent"
    >
      {Icon && <Icon className="text-[13px] text-faint transition-colors group-hover:text-accent group-active:text-accent" />}
      {label}
    </SiteLink>
  );
}
