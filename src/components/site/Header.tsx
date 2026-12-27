'use client';

import { useEffect, useState } from 'react';
import { clsx, useTheme } from '@kbach/react';
import { GITHUB } from '../../lib/site';
import { useModKey, useTouch } from '../../lib/browser';
import { Logo } from '../Logo';
import { SiteLink } from '../SiteLink';
import { GitHubIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from '../icons';
import { VersionMenu } from '../VersionMenu';
import { PLACES, type Place } from './places';

// 44px on a touch screen, the smallest target Apple and Google recommend for a finger
export const iconButton = 'grid size-9 pointer-coarse:size-11 shrink-0 place-items-center rounded-lg text-lg text-muted transition-colors hover:bg-raised hover:text-ink active:bg-raised active:text-ink';

/** The logo always goes home. `short`: without its name where its bar (a container) is a phone's. */
export function Brand({ onClick, short }: { onClick?: () => void; short?: boolean }) {
  return (
    <SiteLink href="/" onClick={onClick} aria-label="Kbach home" className="flex shrink-0 pointer-coarse:h-11 items-center gap-2 rounded-lg active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
      <Logo source={64} shown={28} className="size-7 rounded-md ring-1 ring-gold/30" />
      <span className={clsx('font-display text-xl leading-none font-semibold tracking-tight text-ink', short && 'hidden @min-[30rem]:inline')}>Kbach</span>
    </SiteLink>
  );
}

/**
 * Light or dark, with Kbach's own toggle(). Until it's used, the site follows the device. Both
 * icons are there and dark: picks one, so the built page shows the right one from the first paint.
 */
export function ThemeToggle() {
  const { toggle } = useTheme();
  return (
    <button type="button" onClick={toggle} aria-label="Switch between light and dark" title="Switch between light and dark" className={clsx(iconButton, 'focus-visible:outline-2 focus-visible:outline-gold')}>
      <SunIcon className="col-start-1 row-start-1 motion-safe:transition-transform motion-safe:duration-300 dark:scale-0 dark:-rotate-90" />
      <MoonIcon className="col-start-1 row-start-1 scale-0 rotate-90 motion-safe:transition-transform motion-safe:duration-300 dark:scale-100 dark:rotate-0" />
    </button>
  );
}

export function GitHubLink() {
  return (
    <a href={GITHUB} target="_blank" rel="noreferrer" aria-label="Kbach on GitHub" title="GitHub" className={iconButton}>
      <GitHubIcon />
    </a>
  );
}

/** Docs, Icons and Playground, the one open underlined. The playground's own bar has them too. */
export function SiteNav({ at, className }: { at: Place; className: string }) {
  return (
    <nav aria-label="Site" className={clsx('items-center', className)}>
      {PLACES.map((p) => (
        <SiteLink
          key={p.id}
          href={p.href}
          aria-current={at === p.id ? 'page' : undefined}
          className={clsx(
            'flex h-9 items-center rounded-lg px-2.5 text-sm font-medium whitespace-nowrap underline decoration-2 underline-offset-[7px] transition-colors focus-visible:outline-2 focus-visible:outline-gold pointer-coarse:h-11 lg:px-3',
            at === p.id ? 'text-ink decoration-gold' : 'text-muted decoration-transparent hover:text-ink active:text-ink',
          )}
        >
          {p.label}
        </SiteLink>
      ))}
    </nav>
  );
}

/**
 * The same bar on every page: the brand, Docs, Icons and Playground in the middle, then search,
 * the theme and GitHub. Only a phone's differs: under sm (640px) the links are in the menu, whose
 * button is on the bar only then (in the docs the menu also has the page list; from sm to lg a
 * button above the page's title opens it, DocPageView.tsx).
 *
 * The bar is see-through until the page scrolls: no background, border or blur. On the home page
 * the hero's light runs up behind it.
 */
export function Header({ onMenu, onSearch, at, slug }: { onMenu: () => void; onSearch: () => void; at: Place; slug: string }) {
  const mod = useModKey();
  const touch = useTouch();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const clear = !scrolled;

  return (
    <header
      className={clsx(
        'sticky top-0 z-30 border-b transition-[background-color,border-color,backdrop-filter] duration-300',
        clear ? 'border-transparent bg-transparent' : 'border-line bg-page/85 backdrop-blur-md',
      )}
    >
      <div className="relative mx-auto flex h-14 max-w-[90rem] items-center gap-2 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={onMenu} aria-label="Open navigation" className={clsx(iconButton, '-ml-2 sm:hidden')}>
          <MenuIcon />
        </button>
        <Brand />
        {/* the docs' version (below lg it's in the menu) */}
        {at === 'docs' && (
          <div className="hidden lg:block">
            <VersionMenu slug={slug} />
          </div>
        )}
        {/* in the middle of the bar, whatever is on each side */}
        <SiteNav at={at} className="absolute left-1/2 hidden -translate-x-1/2 sm:flex" />
        <div className="ml-auto flex items-center">
          {/* an icon, and from lg a small box with its keys */}
          <button
            type="button"
            onClick={onSearch}
            aria-label="Search the docs"
            aria-keyshortcuts={mod === '⌘' ? 'Meta+K' : 'Control+K'}
            title={touch ? 'Search the docs' : 'Search the docs (' + mod + ' K)'}
            className="flex size-9 shrink-0 items-center justify-center gap-2 rounded-lg text-lg text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:bg-raised active:text-ink pointer-coarse:size-11 lg:mr-2 lg:h-8 lg:w-52 lg:justify-start lg:border lg:border-line lg:px-2.5 lg:text-[15px] lg:hover:border-gold/50 lg:hover:bg-transparent lg:pointer-coarse:w-52"
          >
            <SearchIcon className="shrink-0" />
            <span className="hidden flex-1 text-left text-[13px] lg:inline">Search</span>
            {/* the keys are drawn by CSS (content: attr()), not text: the button's name ("Search the docs")
                must contain every word it shows. aria-keyshortcuts names the keys instead. */}
            <kbd aria-hidden="true" data-keys={mod + ' K'} className="hidden font-mono text-[11px] text-faint after:content-[attr(data-keys)] lg:pointer-fine:inline" />
          </button>
          <ThemeToggle />
          <GitHubLink />
        </div>
      </div>
      {/* a thin gold line, like the gilt edge of the logo (once the page scrolls) */}
      <div className={clsx('h-px bg-linear-to-r from-transparent via-gold/50 to-transparent transition-opacity duration-300', clear && 'opacity-0')} />
    </header>
  );
}
